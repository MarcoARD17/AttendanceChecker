from app.models.area_model import Area
from app.database.db import db

def create_area(data):
    area = Area(
        name=data["name"]
    )

    db.session.add(area)
    db.session.commit()

    return area


def get_areas():
    return Area.query.all()


def get_area(area_id):
    return Area.query.get(area_id)


def update_area(area_id, updated_data):

    area = Area.query.get(area_id)

    if not area:
        return None

    for key, value in updated_data.items():
        setattr(area, key, value)

    db.session.commit()

    return area


def delete_area(area_id):

    area = Area.query.get(area_id)

    if not area:
        return None

    db.session.delete(area)
    db.session.commit()

    return area