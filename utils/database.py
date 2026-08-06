import os
import sqlite3

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

DATABASE = os.path.join(BASE_DIR, "database.db")


def get_connection():

    conn = sqlite3.connect(DATABASE)

    conn.row_factory = sqlite3.Row

    return conn


def create_database():

    conn = get_connection()

    cursor = conn.cursor()

    cursor.execute("""

    CREATE TABLE IF NOT EXISTS interviews(

        id INTEGER PRIMARY KEY AUTOINCREMENT,

        candidate_name TEXT,

        email TEXT,

        phone TEXT,

        skills TEXT,

        questions TEXT,

        answers TEXT,

        evaluation TEXT,

        score INTEGER,

        interview_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP

    )

    """)

    conn.commit()

    conn.close()


def save_interview(

        candidate_name,
        email,
        phone,
        skills,
        questions,
        answers,
        evaluation,
        score

):

    conn = get_connection()

    cursor = conn.cursor()

    cursor.execute("""

    INSERT INTO interviews(

    candidate_name,
    email,
    phone,
    skills,
    questions,
    answers,
    evaluation,
    score

    )

    VALUES(?,?,?,?,?,?,?,?)

    """,(

        candidate_name,
        email,
        phone,
        skills,
        questions,
        answers,
        evaluation,
        score

    ))

    conn.commit()

    conn.close()


def get_all_interviews():

    conn = get_connection()

    cursor = conn.cursor()

    cursor.execute("""

    SELECT *

    FROM interviews

    ORDER BY interview_date DESC

    """)

    data = cursor.fetchall()

    conn.close()

    return data


def get_interview(interview_id):

    conn = get_connection()

    cursor = conn.cursor()

    cursor.execute("""

    SELECT *

    FROM interviews

    WHERE id=?

    """,(interview_id,))

    data = cursor.fetchone()

    conn.close()

    return data


def delete_interview(interview_id):

    conn = get_connection()

    cursor = conn.cursor()

    cursor.execute("""

    DELETE FROM interviews

    WHERE id=?

    """,(interview_id,))

    conn.commit()

    conn.close()


def total_interviews():

    conn = get_connection()

    cursor = conn.cursor()

    cursor.execute("""

    SELECT COUNT(*) as total

    FROM interviews

    """)

    total = cursor.fetchone()["total"]

    conn.close()

    return total


def average_score():

    conn = get_connection()

    cursor = conn.cursor()

    cursor.execute("""

    SELECT AVG(score) as avg_score

    FROM interviews

    """)

    result = cursor.fetchone()["avg_score"]

    conn.close()

    if result is None:

        return 0

    return round(result,2)


def highest_score():

    conn = get_connection()

    cursor = conn.cursor()

    cursor.execute("""

    SELECT MAX(score) as highest

    FROM interviews

    """)

    result = cursor.fetchone()["highest"]

    conn.close()

    if result is None:

        return 0

    return result


def dashboard_data():

    return{

        "total":total_interviews(),

        "average":average_score(),

        "highest":highest_score()

    }


if __name__=="__main__":

    create_database()

    print("Database Created Successfully")