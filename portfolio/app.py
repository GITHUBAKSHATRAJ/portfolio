from flask import Flask, request, jsonify, render_template
from pymongo import MongoClient
from bson import ObjectId
from bson.errors import InvalidId


app = Flask(__name__)

# Connect to MongoDB
client = MongoClient("mongodb://localhost:27017")
db = client['portfolioDB']
projects_collection = db['projects']
feedback_collection = db['feedback']
certificates_collection = db['certificates']
admin_collection = db['admin']




#1
@app.route("/" , methods = ["GET"])
def home_page():
    all_projects = list(projects_collection.find())
    return render_template("HomePage.html", projects=all_projects)




#2
@app.route("/admin-login", methods=["GET","POST"])
def admin_login():
    if request.method == "GET":
        return render_template("AdminLogin.html")  # render the login page

    # Handle POST request (login form or JS-based login)
    data = request.get_json() or request.form  # support both JSON and form data
    username = data.get("username")
    password = data.get("password")

    admin = admin_collection.find_one({"username": username, "password": password})
    
    if admin:  #ture
        return jsonify({"success": True}) 
    else:
        return jsonify({"success": False, "error": "Invalid credentials"}), 401




#3
@app.route("/admin-dashboard")
def admin_dashboard():
    projects = list(projects_collection.find())
    for project in projects:
        project['_id'] = str(project['_id'])  # Convert ObjectId to string for use in HTML
    return render_template("AdminPanel.html", projects=projects)






@app.route("/project/<project_id>")
def project_detail_page(project_id):
    try:
        project = projects_collection.find_one({"_id": ObjectId(project_id)})
        if not project:
            return "Project not found", 404
        return render_template("ProjectsDetailPage.html", project=project)
    except InvalidId:
        return "Invalid project ID", 400
    except Exception as e:
        return f"Internal Server Error: {str(e)}", 500



@app.route('/submit_feedback', methods=['POST'])  # User side
def submit_feedback():
    data = request.json
    rating = data.get('rating')
    comment = data.get('comment')

    if not comment:
        return jsonify({"success": False, "error": "Comment required"}), 400

    # Insert feedback
    feedback_collection.insert_one({
        "rating": rating,
        "comment": comment
    })

    # Fetch all comments from DB
    comments = list(feedback_collection.find({}, {"_id": 0}))  # exclude _id if not needed

    return jsonify({"success": True, "comments": comments})


@app.route('/get_feedback', methods=['GET'])
def get_feedback():
    feedbacks = list(feedback_collection.find({}, {'_id': 0}))  # Exclude MongoDB _id
    return jsonify(feedbacks)
    








from flask import request, jsonify
import os
from werkzeug.utils import secure_filename

UPLOAD_FOLDER = os.path.join('static', 'image')
os.makedirs(UPLOAD_FOLDER, exist_ok=True)

@app.route("/add-project", methods=["POST"])
def add_project():
    title = request.form.get('title')
    description = request.form.get('description')
    github = request.form.get('github')
    live = request.form.get('live')
    category = request.form.get('category')
    created = request.form.get('created')
    tech_stack = request.form.get('techStack')

    # Print all form fields
    print("\n📥 Received Project Data:")
    print(f"Title      : {title}")
    print(f"Description: {description}")
    print(f"GitHub     : {github}")
    print(f"Live       : {live}")
    print(f"Category   : {category}")
    print(f"Created    : {created}")
    print(f"Tech Stack : {tech_stack}")



    # Save uploaded images
    image_urls = []
    if 'images' in request.files:
        images = request.files.getlist('images')
        for image in images:
            if image.filename != '':
                filename = secure_filename(image.filename)
                path = os.path.join(UPLOAD_FOLDER, filename)
                image.save(path)
                image_urls.append(f"/{path}")
                print(f"✔️ Saved image: {image_urls}")
            else:
                print("⚠️ No images received.")

            # Optional: print all image URLs together
            print("🖼️ All Uploaded Image URLs:", image_urls)


    # Save to MongoDB
    project = {
        "title": title,
        "description": description,
        "github": github,
        "live": live,
        "category": category,
        "created": created,
        "techStack": tech_stack,
        "images": image_urls
    }
    result = projects_collection.insert_one(project)
    return jsonify({"message": "Project added", "id": str(result.inserted_id)})



from flask import request, jsonify
import os
from werkzeug.utils import secure_filename

UPLOAD_FOLDER = os.path.join('static', 'image' , 'certificates')
os.makedirs(UPLOAD_FOLDER, exist_ok=True)





@app.route("/add-certificates", methods=["POST"])
def add_certificates():
    title = request.form.get('title')
    issuer = request.form.get('issuer')
    category = request.form.get('category')
    description = request.form.get('description')
    created = request.form.get('created')

    print("\n📥 Certificate Upload:")
    print(f"Title     : {title}")
    print(f"Issuer    : {issuer}")
    print(f"Category  : {category}")
    print(f"Created   : {created}")
    print(f"Description: {description}")

    cert_url = None
    if 'certificate' in request.files:
        file = request.files['certificate']
        if file.filename != '':
            filename = secure_filename(file.filename)
            save_path = os.path.join('static', 'certificates')
            os.makedirs(save_path, exist_ok=True)
            full_path = os.path.join(save_path, filename)
            file.save(full_path)
            cert_url = f"/{full_path}"
            print(f"✔️ Saved certificate to: {cert_url}")
        else:
            print("⚠️ No certificate file uploaded.")

    # Save to MongoDB (optional)
    certificate = {
        "title": title,
        "issuer": issuer,
        "category": category,
        "description": description,
        "created": created,
        "file": cert_url
    }
    result = certificates_collection.insert_one(certificate)

    return jsonify({"message": "Certificate added", "id": str(result.inserted_id)})













@app.route("/show-certificates", methods=["GET"])
def get_certificates():
    certificates = list(certificates_collection.find({}, {'_id': 0}))
    for cert in certificates:
        print(f"Title: {cert.get('title')}")
    return jsonify(certificates)
    


@app.route("/show-certificatestouser", methods=["GET"])
def get_certificatestouser():
    certificatestouser = list(certificates_collection.find({}, {'_id': 0}))
    return render_template("CertificatesPage.html", certificates=certificatestouser)







@app.route("/add-feedback", methods=["POST"])
def add_feedback():
    data = request.json
    result = feedback_collection.insert_one(data)
    return jsonify({"message": "Feedback added", "id": str(result.inserted_id)})



if __name__ == "__main__":
    app.run(debug=True)
