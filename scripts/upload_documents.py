#!/usr/bin/env python3
"""
Upload foundation PDF documents to the backend storage.
"""

import os
import requests
from pathlib import Path

API_URL = os.environ.get('API_URL', 'http://localhost:3001')
DATA_DIR = Path(__file__).parent.parent / 'data'

# Map file names to document types
DOCUMENT_MAPPING = {
    'ม,ส,บ-ตราสาร.pdf': 'ตราสาร',
    'ม,ส,บ-บัญชีรายชื่อ.pdf': 'บัญชีรายชื่อ',
    'ม,ส,บ-ใบอนุญาติจัดตั้ง.pdf': 'ใบอนุญาตจัดตั้ง',  # Note: fixing typo in filename
}

def get_foundations():
    """Get all foundations from API"""
    response = requests.get(f'{API_URL}/foundations')
    response.raise_for_status()
    return response.json()

def upload_document(foundation_id: str, doc_type: str, file_path: Path):
    """Upload a document to a foundation"""
    with open(file_path, 'rb') as f:
        files = {
            'file': (file_path.name, f, 'application/pdf')
        }
        data = {
            'type': doc_type,
        }
        response = requests.post(
            f'{API_URL}/foundations/{foundation_id}/documents',
            files=files,
            data=data
        )
        response.raise_for_status()
        return response.json()

def main():
    print(f"Connecting to API at: {API_URL}")

    # Get foundations
    foundations = get_foundations()
    if not foundations:
        print("No foundations found!")
        return

    # Use the first foundation (or find by name)
    foundation = foundations[0]
    print(f"Uploading documents to foundation: {foundation['name']} (ID: {foundation['id']})")

    # Upload each PDF
    for filename, doc_type in DOCUMENT_MAPPING.items():
        file_path = DATA_DIR / filename
        if file_path.exists():
            print(f"  Uploading: {filename} as '{doc_type}'...")
            try:
                result = upload_document(foundation['id'], doc_type, file_path)
                print(f"    Success! Document ID: {result['id']}")
            except requests.exceptions.RequestException as e:
                print(f"    Failed: {e}")
        else:
            print(f"  File not found: {file_path}")

if __name__ == '__main__':
    main()
