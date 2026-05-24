from pydantic import BaseModel
from typing import Optional, List
from datetime import date, datetime


# ========== 班级 ==========
class ClassBase(BaseModel):
    name: str
    grade_level: str
    head_teacher: str = ""


class ClassCreate(ClassBase):
    pass


class ClassUpdate(BaseModel):
    name: Optional[str] = None
    grade_level: Optional[str] = None
    head_teacher: Optional[str] = None


class ClassOut(ClassBase):
    id: int
    student_count: Optional[int] = 0

    class Config:
        from_attributes = True


# ========== 学生 ==========
class StudentBase(BaseModel):
    name: str
    gender: str = "男"
    age: Optional[int] = 18
    phone: str = ""
    email: str = ""
    class_id: Optional[int] = None
    enrollment_date: Optional[date] = None


class StudentCreate(StudentBase):
    pass


class StudentUpdate(BaseModel):
    name: Optional[str] = None
    gender: Optional[str] = None
    age: Optional[int] = None
    phone: Optional[str] = None
    email: Optional[str] = None
    class_id: Optional[int] = None
    enrollment_date: Optional[date] = None


class StudentOut(StudentBase):
    id: int
    class_name: Optional[str] = ""
    avg_score: Optional[float] = 0.0

    class Config:
        from_attributes = True


class StudentListOut(BaseModel):
    total: int
    items: List[StudentOut]
    page: int
    page_size: int


# ========== 成绩 ==========
class GradeBase(BaseModel):
    student_id: int
    subject: str
    score: float
    exam_date: Optional[date] = None
    exam_type: str = "月考"


class GradeCreate(GradeBase):
    pass


class GradeUpdate(BaseModel):
    student_id: Optional[int] = None
    subject: Optional[str] = None
    score: Optional[float] = None
    exam_date: Optional[date] = None
    exam_type: Optional[str] = None


class GradeOut(GradeBase):
    id: int
    student_name: Optional[str] = ""

    class Config:
        from_attributes = True


class GradeListOut(BaseModel):
    total: int
    items: List[GradeOut]
    page: int
    page_size: int


# ========== 统计 ==========
class StatsOut(BaseModel):
    total_students: int
    total_classes: int
    total_grades: int
    avg_score: float
    gender_distribution: dict
    top_students: List[dict]
