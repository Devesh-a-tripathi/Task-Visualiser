### AI Day Planner
The AI Day Planner is a web application that helps you organize your daily tasks effortlessly. By leveraging generative AI, the application takes a simple, unstructured list of tasks and automatically generates a structured, visual roadmap. You can then track the status of each task as it progresses.
### How to Run the Project Locally
Follow these steps to get the project up and running on your local machine.
1. **Clone the repository:**
git clone https://github.com/Devesh-a-tripathi/Task-Visualiser.git

2. **Navigate to the frontend directory:**
cd Task-Visualiser

3. **Install dependencies:**
npm install

4. **Run the development server:**
npm run dev

This will start a local server, and you can view the application in your browser. Remember to update the API Gateway URL in the frontend code to connect to your deployed AWS backend.
### Technology Stack
 **Frontend:**
* **React (via Vite):** A fast and modern JavaScript library for building the user interface.
* **Tailwind CSS:** A utility-first CSS framework for rapid and responsive styling.
* <br> 
**Backend (Serverless):**

* **AWS Lambda:** Executes the backend Python code.
* **Amazon API Gateway:** Provides a secure REST API endpoint for the frontend.
* **Amazon Bedrock:** The generative AI service that powers the task organization logic.
* <br>
**Hosting:**
* **Amazon S3:** Stores the static frontend files.
### Our Secret Weapon: Amazon Q AI
Developing this project for the hackathon was a game-changer, largely due to the assistance of **Amazon Q AI**. It acted as an invaluable assistant for development, error handling, and bug fixing.
Amazon Q significantly optimized our productivity in a few key ways:
* **Rapid Debugging:** In situations where we encountered obscure errors that would have taken hours to manually trace, Amazon Q was able to quickly analyze our code and provide precise fixes.
* **Automated Code Changes:** The most impressive feature was its ability to suggest and automatically apply code changes to solve issues. We didn't have to manually edit the code ourselves, which drastically reduced our debugging time and allowed us to focus on building features.
This tool truly demonstrated how AI can serve as a powerful co-developer, streamlining the entire software development lifecycle.
