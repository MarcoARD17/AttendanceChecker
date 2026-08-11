from app.models.attendance_model import Attendance
from app.models.user_model import User
from app.database.db import db
from datetime import datetime
from datetime import datetime, timedelta, date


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


def get_today_attendance():
    today = date.today()
    start = datetime.combine(today, datetime.min.time())
    end = datetime.combine(today, datetime.max.time())

    return Attendance.query.filter(
        Attendance.check_in >= start,
        Attendance.check_in <= end
    ).order_by(Attendance.check_in.desc()).all()


def _get_period_range(period):
    now = datetime.now()

    if period == "week":
        start_date = now.date() - timedelta(days=now.weekday())
        start = datetime.combine(start_date, datetime.min.time())
    elif period == "year":
        start = datetime(now.year, 1, 1)
    else:  # "month" por default
        start = datetime(now.year, now.month, 1)

    return start, now


def get_user_attendance_history(user_id, period="month"):
    start, end = _get_period_range(period)

    return Attendance.query.filter(
        Attendance.user_id == user_id,
        Attendance.check_in >= start,
        Attendance.check_in <= end
    ).order_by(Attendance.check_in.desc()).all()


def get_area_attendance_history(area_id, period="month"):
    start, end = _get_period_range(period)

    return Attendance.query.join(User, Attendance.user_id == User.id).filter(
        User.area_id == area_id,
        Attendance.check_in >= start,
        Attendance.check_in <= end
    ).order_by(Attendance.check_in.desc()).all()