from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import func
from database import get_db
from models import Class, Student
from schemas import ClassCreate, ClassUpdate, ClassOut

router = APIRouter(prefix="/api/classes", tags=["classes"])


@router.get("/", response_model=list[ClassOut])
def list_classes(db: Session = Depends(get_db)):
    classes = db.query(Class).all()
    result = []
    for c in classes:
        count = db.query(func.count(Student.id)).filter(Student.class_id == c.id).scalar()
        result.append(ClassOut(
            id=c.id, name=c.name, grade_level=c.grade_level,
            head_teacher=c.head_teacher, student_count=count or 0
        ))
    return result


@router.get("/{class_id}", response_model=ClassOut)
def get_class(class_id: int, db: Session = Depends(get_db)):
    c = db.query(Class).filter(Class.id == class_id).first()
    if not c:
        raise HTTPException(status_code=404, detail="班级不存在")
    count = db.query(func.count(Student.id)).filter(Student.class_id == c.id).scalar()
    return ClassOut(
        id=c.id, name=c.name, grade_level=c.grade_level,
        head_teacher=c.head_teacher, student_count=count or 0
    )


@router.post("/", response_model=ClassOut)
def create_class(data: ClassCreate, db: Session = Depends(get_db)):
    c = Class(**data.model_dump())
    db.add(c)
    db.commit()
    db.refresh(c)
    return ClassOut(
        id=c.id, name=c.name, grade_level=c.grade_level,
        head_teacher=c.head_teacher, student_count=0
    )


@router.put("/{class_id}", response_model=ClassOut)
def update_class(class_id: int, data: ClassUpdate, db: Session = Depends(get_db)):
    c = db.query(Class).filter(Class.id == class_id).first()
    if not c:
        raise HTTPException(status_code=404, detail="班级不存在")
    for k, v in data.model_dump(exclude_unset=True).items():
        setattr(c, k, v)
    db.commit()
    db.refresh(c)
    count = db.query(func.count(Student.id)).filter(Student.class_id == c.id).scalar()
    return ClassOut(
        id=c.id, name=c.name, grade_level=c.grade_level,
        head_teacher=c.head_teacher, student_count=count or 0
    )


@router.delete("/{class_id}")
def delete_class(class_id: int, db: Session = Depends(get_db)):
    c = db.query(Class).filter(Class.id == class_id).first()
    if not c:
        raise HTTPException(status_code=404, detail="班级不存在")
    db.delete(c)
    db.commit()
    return {"message": "删除成功"}
