from pymongo import MongoClient
from bson.json_util import dumps  # Pretty JSON output

# 🔗 Replace with your DB URI and DB name
MONGO_URI = "mongodb://localhost:27017/"
DB_NAME = "portfolioDB"  # Change this to your DB name
COLLECTION_NAME = "projects"

def test_mongo_connection():
    try:
        # Connect to MongoDB
        client = MongoClient(MONGO_URI)
        db = client[DB_NAME]
        collection = db[COLLECTION_NAME]

        # Fetch all documents
        documents = list(collection.find())

        if not documents:
            print("✅ Connected successfully but no documents found.")
        else:
            print("✅ Connected successfully. Fetched documents:\n")
            for doc in documents:
                print(dumps(doc, indent=4))  # Pretty-print JSON

    except Exception as e:
        print(f"❌ Failed to connect or fetch: {e}")

if __name__ == "__main__":
    test_mongo_connection()
