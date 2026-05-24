from sqlalchemy import Column, Integer, String, Enum, Date, DECIMAL, ForeignKey, TIMESTAMP, func
from sqlalchemy.orm import relationship
from database import Base


class Class(Base):
    __tablename__ = "classes"

    id = Column(Integer, primary_key=True, autoincrement=True)
    name = Column(String(100), nullable=False)
    grade_level = Column(String(20), nullable=False)
    head_teacher = Column(String(50), default="")
    created_at = Column(TIMESTAMP, server_default=func.now())
    updated_at = Column(TIMESTAMP, server_default=func.now(), onupdate=func.now())

    students = relationship("Student", back_populates="cls")


class Student(Base):
    __tablename__ = "students"

    id = Column(Integer, primary_key=True, autoincrement=True)
    name = Column(String(50), nullable=False)
    gender = Column(Enum("男", "女"), default="男")
    age = Column(Integer, default=18)
    phone = Column(String(20), default="")
    email = Column(String(100), default="")
    class_id = Column(Integer, ForeignKey("classes.id", ondelete="SET NULL"), nullable=True)
    enrollment_date = Column(Date, nullable=True)
    created_at = Column(TIMESTAMP, server_default=func.now())
    updated_at = Column(TIMESTAMP, server_default=func.now(), onupdate=func.now())

    cls = relationship("Class", back_populates="students")
    grades = relationship("Grade", back_populates="student", cascade="all, delete-orphan")


class Grade(Base):
    __tablename__ = "grades"

    id = Column(Integer, primary_key=True, autoincrement=True)
    student_id = Column(Integer, ForeignKey("students.id", ondelete="CASCADE"), nullable=False)
    subject = Column(String(50), nullable=False)
    score = Column(DECIMAL(5, 2), nullable=False)
    exam_date = Column(Date, nullable=True)
    exam_type = Column(String(20), default="月考")
    created_at = Column(TIMESTAMP, server_default=func.now())

    student = relationship("Student", back_populates="grades")
