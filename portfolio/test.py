from your_flask_app_filename import app  # replace with your actual app file name

with app.test_client() as client:
    response = client.get("/show-certificates")
    if response.status_code == 200:
        data = response.get_json()
        print("Fetched Certificates from DB:")
        for cert in data:
            print(f"Title: {cert.get('title')}")
    else:
        print("Error:", response.status_code)
