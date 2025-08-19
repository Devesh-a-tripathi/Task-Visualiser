import React, { useState } from 'react';
// Main component for the AI Day Planner application.
export default function App() {
 const [taskInput, setTaskInput] = useState('');
 const [tasks, setTasks] = useState(null);
 const [loading, setLoading] = useState(false);
 const [error, setError] = useState(null);
 // Define the API Gateway URL from environment variables
 const apiGatewayUrl = import.meta.env.VITE_API_GATEWAY_URL;
 /**
  * Handles the form submission to generate the roadmap.
  * It sends the user's task input to the AWS Lambda function via API Gateway.
  * @param {object} e - The event object from the button click.
  */
 const handleGenerate = async (e) => {
   e.preventDefault();
   // Log step 1: Start of the function and validation.
   console.log("Step 1: Starting handleGenerate function.");
   if (!taskInput.trim()) {
     setError('Please enter your tasks.');
     console.log("Step 1.1: Input is empty. Showing error.");
     return;
   }
   // Reset state and show loading indicator.
   console.log("Step 2: Resetting state and showing loading indicator.");
   setLoading(true);
   setError(null);
   setTasks(null);
   try {
     // Perform the API call to the AWS back-end.
     console.log("Step 3: Attempting to fetch from API Gateway URL:", apiGatewayUrl);
     
     // Send the correct format that Lambda function expects
     const requestBody = { taskInput: taskInput };
     console.log("Step 3.0: Request body being sent:", requestBody);
     console.log("Step 3.0a: Stringified request body:", JSON.stringify(requestBody));
     
     const headers = {
       'Content-Type': 'application/json',
       'Accept': 'application/json'
     };
     
     // Add API key if available
     const apiKey = import.meta.env.VITE_API_KEY;
     if (apiKey) {
       headers['x-api-key'] = apiKey;
     }
     
     const response = await fetch(apiGatewayUrl, {
       method: 'POST',
       headers,
       body: JSON.stringify(requestBody),
     });
     // Log step 3.1: Check if response is successful.
     console.log("Step 3.1: Received response. Status:", response.status, "OK:", response.ok);
     console.log("Step 3.1a: Response headers:", Object.fromEntries(response.headers.entries()));
     
     if (!response.ok) {
       const errorText = await response.text();
       console.error("API Error Response:", errorText);
       throw new Error(`API call failed with status: ${response.status}. Response: ${errorText}`);
     }
     // Log step 4: Parsing the JSON data from the response.
     console.log("Step 4: Parsing JSON data from response.");
     const data = await response.json();
     console.log("Step 4.1: Raw response data:", data);
     console.log("Step 4.1a: Response data type:", typeof data);
     console.log("Step 4.1b: Response data keys:", Object.keys(data));
     
     let parsedTasks;
     
     // Check if the response indicates an error
     if (data.statusCode && data.statusCode !== 200) {
       const errorBody = typeof data.body === 'string' ? JSON.parse(data.body) : data.body;
       console.error("API returned error:", errorBody);
       setError(`API Error: ${errorBody.error || 'Unknown error occurred'}`);
       return;
     }
     
     // Handle different response formats
     if (data.body) {
       // API Gateway format with body
       try {
         console.log("Step 4.2: Attempting to parse data.body:", data.body);
         parsedTasks = typeof data.body === 'string' ? JSON.parse(data.body) : data.body;
         console.log("Step 4.3: Successfully parsed tasks from body:", parsedTasks);
         
         // Check if parsedTasks is an error object
         if (parsedTasks.error) {
           setError(`API Error: ${parsedTasks.error}`);
           return;
         }
         
         // Ensure parsedTasks is an array
         if (!Array.isArray(parsedTasks)) {
           console.error("Parsed tasks is not an array:", parsedTasks);
           setError("Error: API did not return a valid task array");
           return;
         }
       } catch (jsonError) {
         console.error("JSON parsing failed for body:", jsonError);
         setError(`Error parsing response body: ${jsonError.message}`);
         return;
       }
     } else if (Array.isArray(data)) {
       // Direct array response
       console.log("Step 4.4: Direct array response detected");
       parsedTasks = data;
     } else if (data.tasks) {
       // Response with tasks property
       console.log("Step 4.5: Tasks property detected");
       parsedTasks = data.tasks;
     } else {
       console.error("Unknown response format:", data);
       setError("Error: Unexpected response format from API");
       return;
     }
     // Log step 5: Preparing tasks for rendering.
     console.log("Step 5: Adding default status to tasks.");
     const tasksWithStatus = parsedTasks.map(task => ({ ...task, status: 'pending' }));
     setTasks(tasksWithStatus);
     console.log("Step 5.1: Final tasks array with status:", tasksWithStatus);
   } catch (err) {
     // Log step 6: Catching and handling any errors.
     console.error('Step 6: An error occurred during the process:', err);
     setError('An error occurred. Please try again.');
   } finally {
     // Log step 7: Hiding the loading indicator.
     console.log("Step 7: Hiding loading indicator.");
     setLoading(false);
   }
 };
 /**
  * Updates the status of a specific task.
  * @param {number} index The index of the task to update.
  * @param {string} newStatus The new status to set ('pending', 'in-progress', 'completed', 'failed').
  */
 const updateTaskStatus = (index, newStatus) => {
   setTasks(prevTasks => {
     const newTasks = [...prevTasks];
     newTasks[index].status = newStatus;
     return newTasks;
   });
 };
 /**
  * Renders the generated roadmap from the AI response.
  * @param {Array<object>} tasks - The array of task objects to render.
  */
 const renderRoadmap = (tasks) => {
   if (!tasks || tasks.length === 0) {
     return <p className="text-gray-400 italic text-center">No tasks to display. Generate a plan to get started.</p>;
   }
   // Map each task object to a visual card in the roadmap.
   return (
<div className="space-y-4">
       {tasks.map((task, index) => (
<TaskCard
           key={index}
           task={task}
           onStatusChange={(newStatus) => updateTaskStatus(index, newStatus)}
         />
       ))}
</div>
   );
 };
 return (
<div className="bg-gray-100 min-h-screen flex items-center justify-center p-4">
<div className="bg-white p-8 rounded-xl shadow-lg w-full max-w-4xl">
<h1 className="text-3xl font-bold text-center text-gray-800 mb-6">AI Day Planner</h1>
<p className="text-center text-gray-600 mb-8">Tell the AI about your tasks, and it will create a visual roadmap for you.</p>
       {/* Form to handle user input and submission */}
<form onSubmit={handleGenerate}>
<div className="mb-6">
<textarea
             id="taskInput"
             rows="1"
             className="w-full p-3 rounded-lg border-2 border-gray-300 focus:outline-none focus:border-indigo-500 transition-colors overflow-hidden resize-none"
             placeholder="Enter tasks here: bug fix, presentation, client meeting prep, etc."
             value={taskInput}
             onChange={(e) => setTaskInput(e.target.value)}
></textarea>
</div>
<div className="flex justify-center mb-6">
<button
             type="submit"
             className="w-full bg-indigo-600 text-white font-bold py-3 px-6 rounded-lg hover:bg-indigo-700 transition-colors duration-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
             disabled={loading}
>
             {loading ? 'Generating...' : 'Generate Roadmap'}
</button>
</div>
</form>
       {/* Loading and Error message displays */}
       {loading && (
<div className="text-center text-gray-500 my-4">
<div className="animate-spin inline-block w-8 h-8 border-4 border-indigo-500 border-t-transparent rounded-full"></div>
<p className="mt-2">Thinking...</p>
</div>
       )}
       {error && (
<div className="text-red-500 text-center mt-4">{error}</div>
       )}
       {/* Output display for the roadmap */}
<div className="bg-gray-50 p-6 rounded-xl border-2 border-gray-200 min-h-[500px] overflow-y-auto">
<h2 className="text-xl font-semibold text-gray-700 mb-4">Your Roadmap:</h2>
         {renderRoadmap(tasks)}
</div>
</div>
</div>
 );
}
// A component for a single task card with interactive status options.
const TaskCard = ({ task, onStatusChange }) => {
 const [isHovered, setIsHovered] = useState(false);
 // Determine the color of the status badge and border based on the task's status.
 let borderColor = 'border-gray-300';
 let statusColor = 'bg-gray-400';
 let statusText = 'Pending';
 if (task.status === 'in-progress') {
   borderColor = 'border-yellow-500';
   statusColor = 'bg-yellow-500';
   statusText = 'In Progress';
 } else if (task.status === 'completed') {
   borderColor = 'border-green-500';
   statusColor = 'bg-green-500';
   statusText = 'Completed';
 } else if (task.status === 'failed') {
   borderColor = 'border-red-500';
   statusColor = 'bg-red-500';
   statusText = 'Failed';
 }
 return (
<div
     className={`relative bg-white p-4 rounded-lg shadow-sm border-l-4 transition-all duration-200 ${borderColor}`}
     onMouseEnter={() => setIsHovered(true)}
     onMouseLeave={() => setIsHovered(false)}
>
<div className="flex justify-between items-center">
<h3 className="font-bold text-gray-800">{task.taskName}</h3>
<span className={`px-2 py-1 text-xs font-semibold text-white rounded-full ${statusColor}`}>
         {statusText}
</span>
</div>
     {/* Status options that appear on hover */}
     {isHovered && (
<div className="absolute top-0 right-0 mt-2 mr-2 bg-white rounded-lg shadow-lg z-10 p-2 border border-gray-200">
<button
           onClick={() => onStatusChange('in-progress')}
           className="w-full text-left px-3 py-1 text-sm text-yellow-700 hover:bg-yellow-100 rounded-md"
>
           In Progress
</button>
<button
           onClick={() => onStatusChange('completed')}
           className="w-full text-left px-3 py-1 text-sm text-green-700 hover:bg-green-100 rounded-md"
>
           Completed
</button>
<button
           onClick={() => onStatusChange('failed')}
           className="w-full text-left px-3 py-1 text-sm text-red-700 hover:bg-red-100 rounded-md"
>
           Failed
</button>
</div>
     )}
<p className="text-sm text-gray-600 mt-1">
       Priority: <span className="font-semibold">{task.priority}</span> |
       Time: <span className="font-semibold">{task.suggestedTime}</span>
</p>
     {task.dependencies && task.dependencies.length > 0 && (
<p className="text-xs text-gray-500 mt-2">To be completed first: {task.dependencies.join(', ')}</p>
     )}
</div>
 );
};