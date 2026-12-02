    # StudyMate — Student Task Management App

    A responsive, front-end UX prototype for organizing student assignments, study sessions and deadlines.

    ## Run the application

    1. Extract the ZIP file.
    2. Open the `StudyMate` folder.
    3. Double-click `index.html` to open it in a modern browser.
    4. For the best development workflow, open the folder in VS Code and use the Live Server extension.

    No build tools, database, API key or installation are required. The app stores tasks and profile settings in the browser's local storage on the current device.

    ## Included functionality

    - Dashboard with total, pending, completed and overdue task counts.
    - Add, edit, delete and complete tasks.
    - Search tasks and filter by status and priority.
    - Monthly calendar with task markers and selected-day details.
    - Completed-task view.
    - Editable display name and optional student ID/email.
    - Light and dark themes.
    - Responsive layout for desktop and mobile screens.
    - Sample tasks on first launch so the prototype is not empty.

    ## Important limitations

    This is a local front-end prototype, not a cloud service. Data is stored in the browser on the device where it is entered. There is no login, shared account, online backup or cross-device synchronization. Internet is needed for the optional Google Fonts and Lucide icon CDN; the main layout and task logic are local files.

    ## UX project design reference

    **Product:** StudyMate  
    **Purpose:** Help students organize academic tasks and deadlines in one simple place.  
    **Primary users:** Students who need a straightforward way to record assignments, set due dates and track completion.  
    **Design direction:** Calm, focused, minimal and accessible. Royal blue is the primary action color; pale backgrounds and clear cards reduce visual clutter.

    ### Main navigation / sitemap

    ```text
    StudyMate
    ├── Dashboard
    │   ├── Progress summary
    │   ├── Task statistics
    │   └── Upcoming tasks
    ├── My Tasks
    │   ├── Search and filters
    │   ├── Add task
    │   ├── Edit task
    │   └── Mark complete / delete
    ├── Calendar
    │   ├── Month navigation
    │   ├── Task date markers
    │   └── Selected-day task details
    ├── Completed
    │   └── Completed task list
    └── Settings
        ├── Profile information
        ├── Appearance
        └── Reset local data
    ```

    ### Core user flow

    ```text
    Open app → Dashboard → Add new task
            → Enter title, subject, due date and priority
            → Save task → View task in My Tasks / Calendar
            → Mark task completed → Completed view
    ```

    ### Suggested wireframe / mockup screens for the report

    1. Dashboard: greeting, progress banner, four statistics, upcoming tasks.
    2. My Tasks: search field, status and priority filters, task list and actions.
    3. Add/Edit Task: title, subject, due date, description, priority and estimated time.
    4. Calendar: monthly grid, date markers and selected-day details.
    5. Settings: profile form, theme switch and local data information.

    ### Suggested user-testing tasks

    Ask 3–5 volunteer student participants to attempt these tasks. Record actual observations; do not invent results.

    1. Add an assignment with a title, subject, due date and high priority.
    2. Find that assignment using the task search.
    3. Change its priority or due date.
    4. Mark it completed and locate it in Completed.
    5. Find tasks due on a selected date using Calendar.
    6. Switch to dark mode and return to light mode.

    Record for each participant: task success (yes/no), time taken, errors or confusion, and their feedback. Summarize findings and improvements in the report.

    ## Before academic submission

    Use your own student details and course information. Verify the problem statement with real student feedback. Conduct the user test and report the real results. Add your own screenshots of the running app, sketches and wireframes. This project is a working prototype; the report still needs your actual research and testing evidence.
