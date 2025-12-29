from sqlalchemy import Column, Integer, String, Float, ForeignKey, DateTime, Date, Boolean
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship
import uuid
from datetime import datetime
from .database import Base

def generate_uuid():
    return str(uuid.uuid4())

class Instructor(Base):
    __tablename__ = "instructors"

    id = Column(String, primary_key=True, default=generate_uuid)
    email = Column(String, unique=True, index=True, nullable=False)
    password_hash = Column(String, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)

    courses = relationship("Course", back_populates="instructor")

class Student(Base):
    __tablename__ = "students"

    id = Column(String, primary_key=True, default=generate_uuid)
    # Masked ID for privacy (e.g. hash of real ID)
    student_id_masked = Column(String, unique=True, index=True, nullable=False) 
    graduation_year = Column(Integer)
    
    enrollments = relationship("Enrollment", back_populates="student")

class Course(Base):
    __tablename__ = "courses"

    id = Column(String, primary_key=True, default=generate_uuid)
    name = Column(String, nullable=False)
    instructor_id = Column(String, ForeignKey("instructors.id"))
    
    instructor = relationship("Instructor", back_populates="courses")
    enrollments = relationship("Enrollment", back_populates="course")

class Enrollment(Base):
    __tablename__ = "enrollments"

    id = Column(String, primary_key=True, default=generate_uuid)
    student_id = Column(String, ForeignKey("students.id"))
    course_id = Column(String, ForeignKey("courses.id"))
    
    student = relationship("Student", back_populates="enrollments")
    course = relationship("Course", back_populates="enrollments")
    metrics = relationship("PerformanceMetric", back_populates="enrollment")

class PerformanceMetric(Base):
    __tablename__ = "performance_metrics"

    id = Column(String, primary_key=True, default=generate_uuid)
    enrollment_id = Column(String, ForeignKey("enrollments.id"))
    
    attendance_pct = Column(Float)
    study_hours_reported = Column(Float)
    current_grade = Column(Float)
    
    # ML Outputs
    predicted_final_grade = Column(Float, nullable=True)
    prediction_confidence_score = Column(Float, nullable=True) # 0.0 to 1.0
    
    record_date = Column(Date, default=datetime.utcnow().date)
    
    enrollment = relationship("Enrollment", back_populates="metrics")
