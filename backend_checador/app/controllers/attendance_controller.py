from app.models.attendance_model import Attendance
from app.database.db import db
from datetime import datetime


def create_attendance_in(data):
    attendance = Attendance.query.filter_by(
    user_id=data["user_id"],
    check_out=None
    ).first()

    if attendance:
        attendance={"status":False, "message":"The user already has an active attendance."}
        return attendance

    attendance = Attendance(
        user_id=data["user_id"],
        check_in=datetime.now()
    )

    db.session.add(attendance)
    db.session.commit()

    return attendance

def update_attendance_out(user_id):

    attendance = Attendance.query.filter_by(
        user_id=user_id,
        check_out=None
    ).first()

    if attendance is None:
        return None

    attendance.check_out = datetime.now()

    db.session.commit()

    return attendance

def get_attendance():

    return Attendance.query.all()


def get_user_attendance(user_id):

    return Attendance.query.filter_by(user_id=user_id).all()


def update_attendance(attendance_id, updated_data):

    attendance = Attendance.query.get(attendance_id)

    if not attendance:
        return None

    for key, value in updated_data.items():
        setattr(attendance, key, value)

    db.session.commit()

    return attendance


def delete_attendance(attendance_id):

    attendance = Attendance.query.get(attendance_id)

    if not attendance:
        return None

    db.session.delete(attendance)
    db.session.commit()

    return attendance