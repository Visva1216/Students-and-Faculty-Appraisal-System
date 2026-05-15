import pymysql
import sys

def create_db(host, user, password):
    try:
        # Connect to MySQL server (without specifying a database)
        print(f"Attempting to connect to MySQL at {host} as user '{user}'...")
        db = pymysql.connect(host=host, user=user, passwd=password)
        cursor = db.cursor()
        
        # Create the database
        cursor.execute("CREATE DATABASE IF NOT EXISTS appraisal_portal;")
        print("✅ Awesome! The 'appraisal_portal' database has been successfully created (or already exists).")
        
        cursor.close()
        db.close()
        return True
    except pymysql.Error as e:
        print(f"❌ Failed to connect or create database. Error: {e}")
        return False

if __name__ == "__main__":
    host = "localhost"
    user = "root"
    password = "" # Try empty password first
    
    if len(sys.argv) > 1:
        password = sys.argv[1]
        
    print("----- Database Setup Script -----")
    success = create_db(host, user, password)
    
    if not success and password == "":
        print("\nTrying with password 'root'...")
        success = create_db(host, user, "root")
        
    if not success and password == "":
        print("\nTrying with password 'yourpassword'...")
        success = create_db(host, user, "yourpassword")

    if not success:
        print("\n⚠️ I couldn't connect to MySQL to create the database. Please make sure:")
        print("1. MySQL is currently running on your computer.")
        print("2. You can pass your root password to this script like this: python setup_db.py 'my_actual_password'")
