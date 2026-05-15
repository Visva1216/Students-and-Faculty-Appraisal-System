import pymysql
import sys

def reset_db(user, password):
    try:
        db = pymysql.connect(host="localhost", user=user, passwd=password)
        cursor = db.cursor()
        cursor.execute("DROP DATABASE IF EXISTS appraisal_portal;")
        cursor.execute("CREATE DATABASE appraisal_portal;")
        cursor.close()
        db.close()
        print("Database completely reset!")
    except Exception as e:
        print(f"Error resetting DB: {e}")

if __name__ == "__main__":
    reset_db("root", sys.argv[1])
