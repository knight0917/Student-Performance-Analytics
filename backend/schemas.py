from pydantic import BaseModel
from typing import Optional, List
from datetime import date

class PerformanceMetricBase(BaseModel):
    attendance_pct: float
    study_hours_reported: float
    current_grade: float
    record_date: Optional[date] = None

class PerformanceMetricCreate(PerformanceMetricBase):
    pass

class PerformanceMetric(PerformanceMetricBase):
    id: str
    enrollment_id: str
    predicted_final_grade: Optional[float] = None
    prediction_confidence_score: Optional[float] = None

    class Config:
        from_attributes = True

class StudentBase(BaseModel):
    student_id_masked: str
    graduation_year: int

class StudentCreate(StudentBase):
    pass

class Student(StudentBase):
    id: str
    class Config:
        from_attributes = True

class CourseBase(BaseModel):
    name: str

class CourseCreate(CourseBase):
    pass

class Course(CourseBase):
    id: str
    instructor_id: str
    class Config:
        from_attributes = True

class InstructorBase(BaseModel):
    email: str

class InstructorCreate(InstructorBase):
    password: str

class Instructor(InstructorBase):
    id: str
    class Config:
        from_attributes = True

class PredictionResponse(BaseModel):
    enrollment_id: str
    predicted_grade: float
    confidence: float
