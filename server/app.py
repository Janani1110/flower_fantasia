from flask import Flask, jsonify, request
from flask_cors import CORS
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.model_selection import train_test_split
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import make_pipeline
from bouquet_data import bouquet_data

app = Flask(__name__)
CORS(app)

descriptions = [
    " ".join([bouquet["description"]] + bouquet["flowers"] + bouquet["occasion"])
    for bouquet in bouquet_data
]

labels = [bouquet["name"] for bouquet in bouquet_data]

# Split data into training and testing sets
X_train, X_test, y_train, y_test = train_test_split(
    descriptions, labels, test_size=0.2, random_state=42
)

# Build and train the model
model = make_pipeline(TfidfVectorizer(), LogisticRegression())
model.fit(X_train, y_train)


@app.get("/api/shop")
def get_data():
    query = request.args.get("q", "default")

    if query == "default":
        return jsonify(bouquet_data)
    else:
        # Predict the bouquet based on the entire query
        predicted_bouquet = model.predict([query])[0]

        # Extract flower-related words from the query (you can expand this list)
        flower_keywords = ["rose", "carnation", "orchid", "tulip", "gerbera"]
        color_keywords = ["pink", "red", "white", "violet", "yellow"]

        # Search for flower and color keywords in the query
        flowers_in_query = [
            flower for flower in flower_keywords if flower in query.lower()
        ]
        colors_in_query = [color for color in color_keywords if color in query.lower()]

        # Filter bouquets based on the presence of flowers, colors, and occasions in the query
        matching_bouquets = [
            bouquet
            for bouquet in bouquet_data
            if predicted_bouquet.lower() in bouquet["name"].lower()
            or any(flower.lower() in bouquet["flowers"] for flower in flowers_in_query)
            or any(color in query.lower() for color in colors_in_query)
            or any(
                occasion.lower() in query.lower() for occasion in bouquet["occasion"]
            )
        ]

        return jsonify(matching_bouquets)


if __name__ == "__main__":
    app.run(debug=True)
