from fastapi import APIRouter, File, UploadFile, HTTPException
import csv
import io
from app.models import Transaction, TransactionList, UploadResponse
from datetime import datetime

router = APIRouter()

MAX_UPLOAD_BYTES = 5 * 1024 * 1024  # 5 MB
MAX_CSV_ROWS = 10_000

# In-memory storage for the current investigation workspace
transactions_store: list[Transaction] = []

@router.post("/transactions", response_model=UploadResponse)
async def upload_transactions(file: UploadFile = File(...)):
    if not file.filename or not file.filename.lower().endswith('.csv'):
        raise HTTPException(status_code=400, detail="File must be a CSV")
    
    contents = await file.read()
    if len(contents) > MAX_UPLOAD_BYTES:
        raise HTTPException(status_code=400, detail="CSV exceeds the 5 MB upload limit")
    if not contents.strip():
        raise HTTPException(status_code=400, detail="CSV file is empty")
    try:
        text = contents.decode('utf-8-sig')
    except UnicodeDecodeError:
        try:
            text = contents.decode('utf-16')
        except UnicodeDecodeError:
            raise HTTPException(status_code=400, detail="CSV must be UTF-8 or UTF-16 encoded")

    buffer = io.StringIO(text)
    reader = csv.DictReader(buffer)
    required_fields = ['id', 'timestamp', 'amount', 'currency', 'type', 'reference']
    if not reader.fieldnames:
        raise HTTPException(status_code=400, detail="CSV must include a header row")
    missing_headers = [field for field in required_fields if field not in reader.fieldnames]
    if missing_headers:
        raise HTTPException(status_code=400, detail=f"CSV is missing required columns: {', '.join(missing_headers)}")
    
    parsed_transactions = []
    errors = []
    
    for i, row in enumerate(reader, start=2):  # start at line 2 (1-indexed, header line 1)
        if i - 1 > MAX_CSV_ROWS:
            errors.append(f"CSV exceeds the {MAX_CSV_ROWS} row limit; remaining rows were skipped")
            break
        try:
            # Validate required fields
            missing = [field for field in required_fields if not row.get(field)]
            if missing:
                errors.append(f"Line {i}: Missing fields: {', '.join(missing)}")
                continue
            
            # Parse timestamp
            try:
                timestamp = datetime.fromisoformat(row['timestamp'].strip())
            except ValueError:
                errors.append(f"Line {i}: Invalid timestamp format. Expected ISO format (YYYY-MM-DDTHH:MM:SS)")
                continue
            
            # Parse amount
            try:
                amount = float(row['amount'])
            except ValueError:
                errors.append(f"Line {i}: Invalid amount. Must be a number")
                continue
            
            # Validate type
            txn_type = row['type'].strip().lower()
            if txn_type not in ['debit', 'credit']:
                errors.append(f"Line {i}: Type must be 'debit' or 'credit'")
                continue
            
            # Create transaction object
            transaction = Transaction(
                id=row['id'].strip(),
                timestamp=timestamp,
                amount=amount,
                currency=row['currency'].strip().upper(),
                type=txn_type,
                reference=row['reference'].strip(),
                metadata={}  # For now, empty; could include extra columns
            )
            parsed_transactions.append(transaction)
        except Exception as e:
            errors.append(f"Line {i}: Unexpected error: {str(e)}")
    
    # A successful parse replaces the workspace so investigation always
    # reflects the uploaded file rather than silently appending duplicates.
    if parsed_transactions:
        transactions_store.clear()
        transactions_store.extend(parsed_transactions)

    return UploadResponse(
        transactions=list(transactions_store) if parsed_transactions else [],
        count=len(transactions_store) if parsed_transactions else 0,
        errors=errors,
    )

@router.get("/transactions", response_model=TransactionList)
def get_transactions():
    return TransactionList(
        transactions=transactions_store,
        count=len(transactions_store)
    )
@router.delete("/transactions", response_model=dict)
def clear_transactions():
    global transactions_store
    transactions_store.clear()
    return {"message": "All transactions cleared"}
