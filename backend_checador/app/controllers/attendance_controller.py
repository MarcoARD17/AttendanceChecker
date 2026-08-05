from app.models.attendance_model import Attendance
from app.database.db import db


def create_attendance(data):

    attendance = Attendance(
        user_id=data["user_id"],
        check_in=data.get("check_in"),
        check_out=data.get("check_out")
    )

    db.session.add(attendance)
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