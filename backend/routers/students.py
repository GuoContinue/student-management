from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from sqlalchemy import func
from database import get_db
from models import Student, Class, Grade
from schemas import StudentCreate, StudentUpdate, StudentOut, StudentListOut, StatsOut

router = APIRouter(prefix="/api/students", tags=["students"])


@router.get("/", response_model=StudentListOut)
def list_students(
    keyword: str = Query("", description="搜索关键词(姓名)"),
    class_id: int = Query(None, description="班级筛选"),
    page: int = Query(1, ge=1),
    page_size: int = Query(10, ge=1, le=100),
    db: Session = Depends(get_db),
):
    q = db.query(Student)
    if keyword:
        q = q.filter(Student.name.contains(keyword))
    if class_id:
        q = q.filter(Student.class_id == class_id)

    total = q.count()
    students = q.order_by(Student.id.desc()).offset((page - 1) * page_size).limit(page_size).all()

    items = []
    for s in students:
        cls_name = s.cls.name if s.cls else ""
        avg = db.query(func.avg(Grade.score)).filter(Grade.student_id == s.id).scalar()
        items.append(StudentOut(
            id=s.id, name=s.name, gender=s.gender, age=s.age,
            phone=s.phone, email=s.email, class_id=s.class_id,
            enrollment_date=s.enrollment_date,
            class_name=cls_name, avg_score=round(float(avg), 2) if avg else 0.0
        ))

    return StudentListOut(total=total, items=items, page=page, page_size=page_size)


@router.get("/{student_id}", response_model=StudentOut)
def get_student(student_id: int, db: Session = Depends(get_db)):
    s = db.query(Student).filter(Student.id == student_id).first()
    if not s:
        raise HTTPException(status_code=404, detail="学生不存在")
    cls_name = s.cls.name if s.cls else ""
    avg = db.query(func.avg(Grade.score)).filter(Grade.student_id == s.id).scalar()
    return StudentOut(
        id=s.id, name=s.name, gender=s.gender, age=s.age,
        phone=s.phone, email=s.email, class_id=s.class_id,
        enrollment_date=s.enrollment_date,
        class_name=cls_name, avg_score=round(float(avg), 2) if avg else 0.0
    )


@router.post("/", response_model=StudentOut)
def create_student(data: StudentCreate, db: Session = Depends(get_db)):
    s = Student(**data.model_dump())
    db.add(s)
    db.commit()
    db.refresh(s)
    cls_name = s.cls.name if s.cls else ""
    return StudentOut(
        id=s.id, name=s.name, gender=s.gender, age=s.age,
        phone=s.phone, email=s.email, class_id=s.class_id,
        enrollment_date=s.enrollment_date,
        class_name=cls_name, avg_score=0.0
    )


@router.put("/{student_id}", response_model=StudentOut)
def update_student(student_id: int, data: StudentUpdate, db: Session = Depends(get_db)):
    s = db.query(Student).filter(Student.id == student_id).first()
    if not s:
        raise HTTPException(status_code=404, detail="学生不存在")
    for k, v in data.model_dump(exclude_unset=True).items():
        setattr(s, k, v)
    db.commit()
    db.refresh(s)
    cls_name = s.cls.name if s.cls else ""
    avg = db.query(func.avg(Grade.score)).filter(Grade.student_id == s.id).scalar()
    return StudentOut(
        id=s.id, name=s.name, gender=s.gender, age=s.age,
        phone=s.phone, email=s.email, class_id=s.class_id,
        enrollment_date=s.enrollment_date,
        class_name=cls_name, avg_score=round(float(avg), 2) if avg else 0.0
    )


@router.delete("/{student_id}")
def delete_student(student_id: int, db: Session = Depends(get_db)):
    s = db.query(Student).filter(Student.id == student_id).first()
    if not s:
        raise HTTPException(status_code=404, detail="学生不存在")
    db.delete(s)
    db.commit()
    return {"message": "删除成功"}


@router.get("/stats/summary", response_model=StatsOut)
def get_stats(db: Session = Depends(get_db)):
    total_students = db.query(func.count(Student.id)).scalar()
    total_classes = db.query(func.count(Class.id)).scalar()
    total_grades = db.query(func.count(Grade.id)).scalar()
    avg_score = db.query(func.avg(Grade.score)).scalar() or 0

    male = db.query(func.count(Student.id)).filter(Student.gender == "男").scalar()
    female = db.query(func.count(Student.id)).filter(Student.gender == "女").scalar()
    gender_dist = {"男": male, "女": female}

    top = db.query(
        Student.id, Student.name,
        func.avg(Grade.score).label("avg_score")
    ).join(Grade).group_by(Student.id).order_by(func.avg(Grade.score).desc()).limit(5).all()

    top_students = [
        {"id": s.id, "name": s.name, "avg_score": round(float(s.avg_score), 2)}
        for s in top
    ]

    return StatsOut(
        total_students=total_students,
        total_classes=total_classes,
        total_grades=total_grades,
        avg_score=round(float(avg_score), 2),
        gender_distribution=gender_dist,
        top_students=top_students
    )
