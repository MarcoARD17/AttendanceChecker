from app.models.schedule_model import Schedule
from app.database.db import db


def create_schedule(data):

    schedule = Schedule(
        user_id=data["user_id"],
        day_of_week=data["day_of_week"],
        start_time=data["start_time"],
        end_time=data["end_time"]
    )

    db.session.add(schedule)
    db.session.commit()

    return schedule


def get_schedules():

    return Schedule.query.all()


def get_user_schedule(user_id):

    return Schedule.query.filter_by(user_id=user_id).all()


def update_schedule(schedule_id, updated_data):

    schedule = Schedule.query.get(schedule_id)

    if not schedule:
        return None

    for key, value in updated_data.items():
        setattr(schedule, key, value)

    db.session.commit()

    return schedule


def delete_schedule(schedule_id):

    schedule = Schedule.query.get(schedule_id)

    if not schedule:
        return None

    db.session.delete(schedule)
    db.session.commit()

    return schedule