#!/usr/bin/env python3
"""
Google Sheets Helper - Read and Write data to Google Sheets
"""

import json
import sys
from pathlib import Path
from google.oauth2 import service_account
from googleapiclient.discovery import build

CREDENTIALS_PATH = Path(__file__).parent.parent / "credentials" / "service-account.json"
SPREADSHEET_ID = "1fNryebMIaPAccjo-yMSzD8UaGM4xGfypPMsf66rbvQU"

def get_sheets_service():
    """Create Google Sheets API service"""
    credentials = service_account.Credentials.from_service_account_file(
        str(CREDENTIALS_PATH),
        scopes=["https://www.googleapis.com/auth/spreadsheets"]
    )
    return build('sheets', 'v4', credentials=credentials)

def list_sheets():
    """List all sheets in the spreadsheet"""
    service = get_sheets_service()
    spreadsheet = service.spreadsheets().get(spreadsheetId=SPREADSHEET_ID).execute()
    sheets = spreadsheet.get('sheets', [])
    for sheet in sheets:
        props = sheet.get('properties', {})
        print(f"Sheet: {props.get('title')} (ID: {props.get('sheetId')})")
    return sheets

def read_sheet(sheet_name, range_notation="A1:Z100"):
    """Read data from a sheet"""
    service = get_sheets_service()
    # URL encode the sheet name if it contains special characters
    full_range = f"'{sheet_name}'!{range_notation}"
    result = service.spreadsheets().values().get(
        spreadsheetId=SPREADSHEET_ID,
        range=full_range
    ).execute()
    values = result.get('values', [])
    return values

def write_to_sheet(sheet_name, range_notation, values):
    """Write data to a sheet"""
    service = get_sheets_service()
    full_range = f"'{sheet_name}'!{range_notation}"
    body = {'values': values}
    result = service.spreadsheets().values().update(
        spreadsheetId=SPREADSHEET_ID,
        range=full_range,
        valueInputOption='USER_ENTERED',
        body=body
    ).execute()
    print(f"Updated {result.get('updatedCells')} cells")
    return result

def append_to_sheet(sheet_name, range_notation, values):
    """Append data to a sheet"""
    service = get_sheets_service()
    full_range = f"'{sheet_name}'!{range_notation}"
    body = {'values': values}
    result = service.spreadsheets().values().append(
        spreadsheetId=SPREADSHEET_ID,
        range=full_range,
        valueInputOption='USER_ENTERED',
        insertDataOption='INSERT_ROWS',
        body=body
    ).execute()
    print(f"Appended {result.get('updates', {}).get('updatedCells')} cells")
    return result

if __name__ == "__main__":
    if len(sys.argv) < 2:
        print("Usage: python sheets_helper.py [list|read|write] [args...]")
        sys.exit(1)

    command = sys.argv[1]

    if command == "list":
        list_sheets()
    elif command == "read":
        sheet_name = sys.argv[2] if len(sys.argv) > 2 else "Sheet1"
        range_notation = sys.argv[3] if len(sys.argv) > 3 else "A1:Z100"
        data = read_sheet(sheet_name, range_notation)
        for row in data:
            print(row)
    else:
        print(f"Unknown command: {command}")
