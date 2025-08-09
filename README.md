Interactive AI & Affective Computing Visualizer

This project is a real-time, multi-modal interactive art system that runs entirely in the browser. It begins as a simple 3D scene and evolves into a sophisticated application that perceives and responds to its environment through sound, computer vision, and even human emotion.

The system uses a webcam and microphone to drive a dynamic, generative 3D world, demonstrating a powerful fusion of web technologies and on-device Artificial Intelligence.
🌟 Key Features

This project was built incrementally, with each stage adding a new layer of interactivity and intelligence:

    🎨 Real-Time 3D Rendering: A dynamic 3D scene built with Three.js, featuring a central geometric shape and a surrounding particle system.

    🎛️ Live Fine-Tuning: A lil-gui control panel that allows for real-time manipulation of the scene's materials, colors, and lighting.

    🎵 Advanced Music Visualization: The system analyzes microphone input, breaking it down into bass, mids, and treble frequencies. Each frequency band independently controls a different visual aspect (e.g., bass scales the object, mids affect the glow, treble makes particles sparkle).

    🤖 AI Object Recognition: Using TensorFlow.js and the COCO-SSD model, the application performs real-time object detection through the webcam. The 3D scene reacts to the detected object by changing color and having the particle system swarm towards it.

    😊 Affective Computing (Emotion Recognition): The final and most advanced feature uses face-api.js to perform real-time facial expression recognition. The entire "mood" of the 3D world—its color palette, animation speed, and lighting—changes based on the detected emotion (happy, sad, surprised, neutral).

💻 Tech Stack

    Backend: Python, FastAPI, Uvicorn

    Frontend: HTML5, CSS3, JavaScript (ES6+)

    3D Graphics: Three.js

    Animation: GSAP (GreenSock Animation Platform)

    On-Device AI:

        TensorFlow.js

        COCO-SSD Model (for Object Detection)

        face-api.js (for Facial Expression Recognition)

    UI Controls: lil-gui

🚀 Setup and Installation

To run this project locally, follow these steps:

    Clone the repository:

    git clone https://github.com/your-username/your-repo-name.git
    cd your-repo-name

    Install Python dependencies:

    pip install -r requirements.txt

    Download Face-API Models:

        The face-api.js library requires pre-trained model files to function.

        Create a new folder named models inside the static directory (static/models).

        Download the model files from the face-api.js GitHub repository's weights folder and place them inside static/models.

    Run the FastAPI server:

    uvicorn app.main:app --reload

    Open your browser and navigate to http://127.0.0.1:8000.

    Grant permissions: The browser will ask for permission to use your webcam and microphone. These are required for the AI and sound features to work.

⚠️ Project Status: Development Paused

Please Note: The development of this project has been paused. The final and most computationally intensive feature, the Affective Computing System, requires running multiple AI models (object detection and facial recognition) simultaneously in real-time.

While the code is implemented, running this multi-modal perception loop proved to be too demanding for my current laptop's hardware configuration, leading to low frame rates. The project in its final state is a proof-of-concept that is ready to run on more powerful hardware. The earlier features (music visualization, object detection) run efficiently on most systems.
✨ Future Work

Given more powerful hardware, here are some exciting directions this project could take:

    Multi-Object Interaction: Allow the scene to react to multiple detected objects at once.

    Gesture Control: Integrate a hand-tracking model (like handpose) to allow users to "sculpt" the 3D scene with hand gestures.

    Generative AI Integration: Connect the detected emotion or objects to a text-generation AI (like GPT or Gemini) to create a descriptive narrative of the scene in real-time.