from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from database import get_db
from models import Grade, Student
from schemas import GradeCreate, GradeUpdate, GradeOut, GradeListOut

router = APIRouter(prefix="/api/grades", tags=["grades"])


@router.get("/", response_model=GradeListOut)
def list_grades(
    student_id: int = Query(None),
    subject: str = Query(""),
    exam_type: str = Query(""),
    page: int = Query(1, ge=1),
    page_size: int = Query(10, ge=1, le=100),
    db: Session = Depends(get_db),
):
    q = db.query(Grade)
    if student_id:
        q = q.filter(Grade.student_id == student_id)
    if subject:
        q = q.filter(Grade.subject == subject)
    if exam_type:
        q = q.filter(Grade.exam_type == exam_type)

    total = q.count()
    grades = q.order_by(Grade.id.desc()).offset((page - 1) * page_size).limit(page_size).all()

    items = []
    for g in grades:
        items.append(GradeOut(
            id=g.id, student_id=g.student_id, subject=g.subject,
            score=float(g.score), exam_date=g.exam_date, exam_type=g.exam_type,
            student_name=g.student.name if g.student else ""
        ))

    return GradeListOut(total=total, items=items, page=page, page_size=page_size)


@router.get("/{grade_id}", response_model=GradeOut)
def get_grade(grade_id: int, db: Session = Depends(get_db)):
    g = db.query(Grade).filter(Grade.id == grade_id).first()
    if not g:
        raise HTTPException(status_code=404, detail="成绩不存在")
    return GradeOut(
        id=g.id, student_id=g.student_id, subject=g.subject,
        score=float(g.score), exam_date=g.exam_date, exam_type=g.exam_type,
        student_name=g.student.name if g.student else ""
    )


@router.post("/", response_model=GradeOut)
def create_grade(data: GradeCreate, db: Session = Depends(get_db)):
    s = db.query(Student).filter(Student.id == data.student_id).first()
    if not s:
        raise HTTPException(status_code=404, detail="学生不存在")
    g = Grade(**data.model_dump())
    db.add(g)
    db.commit()
    db.refresh(g)
    return GradeOut(
        id=g.id, student_id=g.student_id, subject=g.subject,
        score=float(g.score), exam_date=g.exam_date, exam_type=g.exam_type,
        student_name=s.name
    )


@router.put("/{grade_id}", response_model=GradeOut)
def update_grade(grade_id: int, data: GradeUpdate, db: Session = Depends(get_db)):
    g = db.query(Grade).filter(Grade.id == grade_id).first()
    if not g:
        raise HTTPException(status_code=404, detail="成绩不存在")
    for k, v in data.model_dump(exclude_unset=True).items():
        setattr(g, k, v)
    db.commit()
    db.refresh(g)
    return GradeOut(
        id=g.id, student_id=g.student_id, subject=g.subject,
        score=float(g.score), exam_date=g.exam_date, exam_type=g.exam_type,
        student_name=g.student.name if g.student else ""
    )


@router.delete("/{grade_id}")
def delete_grade(grade_id: int, db: Session = Depends(get_db)):
    g = db.query(Grade).filter(Grade.id == grade_id).first()
    if not g:
        raise HTTPException(status_code=404, detail="成绩不存在")
    db.delete(g)
    db.commit()
    return {"message": "删除成功"}
