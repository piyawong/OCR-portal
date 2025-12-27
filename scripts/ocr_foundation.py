#!/usr/bin/env python3
"""
Foundation Document OCR Script
Uses Google Cloud Vision API to extract text from PDF documents directly
"""

import os
import re
import json
import sys
from pathlib import Path

from google.cloud import vision
from google.oauth2 import service_account

# Configuration
CREDENTIALS_PATH = Path(__file__).parent.parent / "credentials" / "service-account.json"
DATA_PATH = Path(__file__).parent.parent / "data"
OUTPUT_PATH = Path(__file__).parent.parent / "output"


def get_vision_client() -> vision.ImageAnnotatorClient:
    """Create Google Cloud Vision client with service account credentials"""
    credentials = service_account.Credentials.from_service_account_file(
        str(CREDENTIALS_PATH),
        scopes=["https://www.googleapis.com/auth/cloud-vision"]
    )
    return vision.ImageAnnotatorClient(credentials=credentials)


def ocr_pdf(client: vision.ImageAnnotatorClient, pdf_path: str) -> str:
    """
    Perform OCR on PDF using Google Cloud Vision API directly
    Uses batch_annotate_files which supports PDF natively
    """
    print(f"Reading PDF: {pdf_path}")

    with open(pdf_path, "rb") as f:
        pdf_content = f.read()

    # Create input config for PDF
    input_config = vision.InputConfig(
        content=pdf_content,
        mime_type="application/pdf"
    )

    # Request OCR for all pages (max 5 pages per request in sync mode)
    # For longer PDFs, we need to make multiple requests
    feature = vision.Feature(type_=vision.Feature.Type.DOCUMENT_TEXT_DETECTION)

    # Get PDF page count (approximate by file size or use PyPDF2)
    # Vision API sync mode supports max 5 pages, so we'll process in batches
    all_text = []
    page_start = 1
    batch_size = 5

    while True:
        request = vision.AnnotateFileRequest(
            input_config=input_config,
            features=[feature],
            pages=list(range(page_start, page_start + batch_size))
        )

        response = client.batch_annotate_files(requests=[request])

        if not response.responses or not response.responses[0].responses:
            break

        file_response = response.responses[0]

        if file_response.error.message:
            print(f"  Error: {file_response.error.message}")
            break

        pages_processed = 0
        for page_response in file_response.responses:
            if page_response.full_text_annotation:
                page_num = page_start + pages_processed
                text = page_response.full_text_annotation.text
                all_text.append(f"--- Page {page_num} ---\n{text}")
                print(f"  Processed page {page_num}")
                pages_processed += 1

        if pages_processed < batch_size:
            # No more pages
            break

        page_start += batch_size

    return "\n\n".join(all_text)


def parse_filename(filename: str) -> tuple[str, str]:
    """Parse filename to extract abbreviation and document type"""
    # Format: ม,ส,บ-ตราสาร.pdf
    name = Path(filename).stem
    parts = name.split('-')
    if len(parts) >= 2:
        return parts[0], parts[1]
    return name, "unknown"


def parse_charter_text(text: str) -> dict:
    """Parse OCR text to extract charter structure"""
    charter = {
        "foundation_name": "",
        "foundation_short_name": "",
        "address": "",
        "sections": []
    }

    # Extract foundation name from header
    header_pattern = r'มูลนิธิ[\.…\s]+([^\n]+)'
    header_match = re.search(header_pattern, text[:500])
    if header_match:
        charter["foundation_name"] = header_match.group(1).strip().replace('.', '').strip()

    # Extract short name (ชื่อย่อ)
    short_pattern = r'ชื่อย่อ["\s\.]*([^\n"\.]+)'
    short_match = re.search(short_pattern, text)
    if short_match:
        charter["foundation_short_name"] = short_match.group(1).strip()

    # Parse sections (หมวด)
    section_pattern = r'หมวด(?:ที่)?\s*([0-9๐-๙]+)\s*\n?\s*([^\n]+)'
    section_matches = list(re.finditer(section_pattern, text))

    for i, match in enumerate(section_matches):
        section_num = match.group(1)
        section_title = match.group(2).strip()

        # Get text until next section or end
        start_pos = match.end()
        end_pos = section_matches[i + 1].start() if i + 1 < len(section_matches) else len(text)
        section_text = text[start_pos:end_pos]

        section = {
            "number": section_num,
            "title": section_title,
            "articles": []
        }

        # Parse articles (ข้อ) within section
        article_pattern = r'ข้อ\s*([0-9๐-๙]+)\s*\.?\s*([^\n]+(?:\n(?!ข้อ\s*[0-9๐-๙]|หมวด)[^\n]*)*)'
        for article_match in re.finditer(article_pattern, section_text):
            article_num = article_match.group(1)
            article_content = article_match.group(2).strip()

            section["articles"].append({
                "number": article_num,
                "content": article_content
            })

        charter["sections"].append(section)

    return charter


def process_documents():
    """Process all foundation documents in the data directory"""
    client = get_vision_client()
    foundations = {}

    pdf_files = list(DATA_PATH.glob("*.pdf"))
    print(f"Found {len(pdf_files)} PDF files\n")

    for pdf_file in pdf_files:
        abbrev, doc_type = parse_filename(pdf_file.name)
        print(f"Processing: {pdf_file.name}")
        print(f"  Foundation: {abbrev}, Type: {doc_type}")

        if abbrev not in foundations:
            foundations[abbrev] = {
                "abbreviation": abbrev,
                "full_name": "",
                "documents": {}
            }

        # Perform OCR
        raw_text = ocr_pdf(client, str(pdf_file))

        # Store results
        foundations[abbrev]["documents"][doc_type] = {
            "raw_text": raw_text,
            "parsed": None
        }

        # Parse charter specifically
        if doc_type == "ตราสาร":
            parsed = parse_charter_text(raw_text)
            foundations[abbrev]["documents"][doc_type]["parsed"] = parsed
            foundations[abbrev]["full_name"] = parsed.get("foundation_name", "")

        print()

    return foundations


def save_results(foundations: dict):
    """Save OCR results to JSON files"""
    OUTPUT_PATH.mkdir(exist_ok=True)

    for abbrev, data in foundations.items():
        # Save structured JSON
        output_file = OUTPUT_PATH / f"{abbrev}.json"
        with open(output_file, "w", encoding="utf-8") as f:
            json.dump(data, f, ensure_ascii=False, indent=2)
        print(f"Saved: {output_file}")

        # Save raw text files
        for doc_type, doc_data in data["documents"].items():
            raw_file = OUTPUT_PATH / f"{abbrev}-{doc_type}-raw.txt"
            with open(raw_file, "w", encoding="utf-8") as f:
                f.write(doc_data["raw_text"])
            print(f"Saved: {raw_file}")


def main():
    print("=" * 60)
    print("Foundation Document OCR Script")
    print("Using Google Cloud Vision API (Direct PDF Support)")
    print("=" * 60 + "\n")

    if not CREDENTIALS_PATH.exists():
        print(f"Error: Credentials not found: {CREDENTIALS_PATH}")
        sys.exit(1)

    if not DATA_PATH.exists():
        print(f"Error: Data directory not found: {DATA_PATH}")
        sys.exit(1)

    foundations = process_documents()
    save_results(foundations)

    print("\n" + "=" * 60)
    print(f"Done! Processed {len(foundations)} foundation(s)")
    print("=" * 60)


if __name__ == "__main__":
    main()
