from fastapi import FastAPI, UploadFile, File, HTTPException, Depends, status
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
import pandas as pd
import io
from typing import List
from . import models, schemas, database
from sklearn.linear_model import LinearRegression
import numpy as np

models.Base.metadata.create_all(bind=database.engine)

app = FastAPI(title="Student Performance Analytics Platform")

# CORS setup for Next.js frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Dependency
def get_db():
    db = database.SessionLocal()
    try:
        yield db
    finally:
        db.close()

@app.get("/")
def read_root():
    return {"status": "ok", "version": "0.1.0"}

def run_regression_analysis(df: pd.DataFrame):
    """
    Simple regression model: Study Hours + Attendance -> Final Grade
    Returns a trained model and a confidence score (R^2).
    """
    # Basic data cleaning
    df = df.dropna()
    if len(df) < 5:
        return None, 0.0, len(df) # Not enough data
        
    X = df[['study_hours', 'attendance_pct']]
    y = df['current_grade']
    
    
    model = LinearRegression()
    model.fit(X, y)
    
    confidence = model.score(X, y) # R-squared
    return model, confidence, len(df)

def standardize_columns(df: pd.DataFrame) -> pd.DataFrame:
    """
    Attempts to map variable column names to the expected standard schema.
    """
    # Normalize headers: lower case, strip whitespace
    df.columns = [str(c).lower().strip().replace(' ', '_') for c in df.columns]
    
    # Map of Standard Name -> List of potential aliases (heuristics)
    column_mapping = {
        'student_id': ['id', 'student', 'userid', 'studentid', 'student_no'],
        'study_hours': ['hours', 'study', 'studytime', 'hours_studied', 'duration'],
        'attendance_pct': ['attendance', 'attendance_percentage', 'attendance_%', 'presence', 'participation'],
        'current_grade': ['grade', 'score', 'mark', 'current_grade', 'final_grade', 'percentage', 'result']
    }
    
    # Invert the mapping for O(1) lookup: alias -> standard
    alias_to_standard = {}
    for standard, aliases in column_mapping.items():
        # Add the standard name itself just in case
        alias_to_standard[standard] = standard
        for alias in aliases:
            alias_to_standard[alias] = standard

    # Rename columns if they match an alias
    new_columns = []
    for col in df.columns:
        # Check exact alias match
        if col in alias_to_standard:
            new_columns.append(alias_to_standard[col])
        else:
            # Check partial match (e.g. "total_study_hours" matches "study_hours")
            mapped = col
            for standard, aliases in column_mapping.items():
                if any(alias in col for alias in aliases):
                    mapped = standard
                    break
            new_columns.append(mapped)
            
    df.columns = new_columns
    
    # Handle duplicate columns if multiple mapped to same standard (take first)
    df = df.loc[:, ~df.columns.duplicated()]
    return df

@app.post("/upload/data", response_model=dict)
async def upload_data(
    course_id: str, 
    file: UploadFile = File(...), 
    db: Session = Depends(get_db)
):
    """
    Ingest CSV or Excel, validate, and run immediate analysis.
    Expected columns: student_id, study_hours, attendance_pct, current_grade
    """
    filename = file.filename.lower()
    contents = await file.read()
    
    try:
        if filename.endswith('.csv'):
            df = pd.read_csv(io.StringIO(contents.decode('utf-8')))
        elif filename.endswith(('.xls', '.xlsx')):
            df = pd.read_excel(io.BytesIO(contents))
        else:
            raise HTTPException(status_code=400, detail="Invalid file type. Please upload a CSV or Excel file.")
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Could not parse file: {str(e)}")

    # INTELLIGENT MAPPING: Attempt to standardize column names
    df = standardize_columns(df)

    # Validation
    required_cols = ['student_id', 'study_hours', 'attendance_pct', 'current_grade']
    missing_cols = [col for col in required_cols if col not in df.columns]
    
    if missing_cols:
        error_msg = (
            f"Could not map columns. Missing: {missing_cols}. "
            f"Found: {list(df.columns)}. "
            "Please ensure file contains student ID, study hours, attendance, and grade columns."
        )
        raise HTTPException(status_code=400, detail=error_msg)
        
    # logic to save data would go here (omitted for MVP brevity, focusing on analysis return)
    
    # Run Analysis
    model, confidence, valid_count = run_regression_analysis(df)
    
    # Generate Predictions for the uploaded batch
    if model:
        predictions = model.predict(df[['study_hours', 'attendance_pct']])
        df['predicted_final'] = predictions
    else:
        df['predicted_final'] = df['current_grade'] # Fallback
        
    # Get model parameters for frontend simulation
    model_params = {}
    if model:
        # X was defined as [['study_hours', 'attendance_pct']]
        model_params = {
            "intercept": model.intercept_,
            "coefficients": {
                "study_hours": model.coef_[0],
                "attendance_pct": model.coef_[1]
            }
        }

    return {
        "message": "Analysis Complete",
        "rows_processed": valid_count,
        "total_rows_uploaded": len(df),
        "model_confidence_r2": round(confidence, 2) if model else 0.0,
        "model_params": model_params,
        "sample_prediction": df[['student_id', 'predicted_final']].head(3).to_dict(orient='records'),
        "chart_data": df[['student_id', 'study_hours', 'attendance_pct', 'current_grade', 'predicted_final']].to_dict(orient='records')
    }
