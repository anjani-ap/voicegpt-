import os
import threading
from flask import Flask, jsonify
from flask_cors import CORS
from google import genai
from dotenv import load_dotenv
import speech_recognition as sr
import pyttsx3

load_dotenv()

app = Flask(__name__)
CORS(app)

req = genai.Client(api_key=os.getenv("api_key"))

def speak_text(text):
    """Helper function to speak text out loud in the background."""
    engine = pyttsx3.init()
    engine.setProperty('rate', 160) 
    engine.say(text)
    engine.runAndWait()

@app.route("/voice_chat", methods=["POST"])
def voice_chat():
    recognizer = sr.Recognizer()
    
    with sr.Microphone() as source:
        print("Adjusting for background noise... Please wait.")
        recognizer.adjust_for_ambient_noise(source, duration=1)
        print("Listening now! Speak into your microphone...")
        
        try:
            audio = recognizer.listen(source, timeout=5, phrase_time_limit=15)
            user_text = recognizer.recognize_google(audio).lower()
            print(f"Recognized Text: {user_text}")
            
        except sr.WaitTimeoutError:
            return jsonify({"error": "No speech detected. Try again."}), 400
        except sr.UnknownValueError:
            return jsonify({"error": "Could not understand audio. Try again."}), 400
        except Exception as e:
            return jsonify({"error": f"Microphone error: {str(e)}"}), 500

    try:
        resp = req.models.generate_content(
            model="gemini-2.5-flash",
            contents=user_text
        )
        ai_response = resp.text
        print(f"AI Response: {ai_response}")
        
        # FIX: Start the voice in a background thread
        thread = threading.Thread(target=speak_text, args=(ai_response,))
        thread.start()

        # FIX: Return the text to React immediately!
        return jsonify({
            "user_query": user_text,
            "ai_response": ai_response
        })

    except Exception as e:
        return jsonify({"error": str(e)}), 500

if __name__ == "__main__":
    app.run(port=5000, debug=True)