Application features/Working:
- This is an AI powered Reviewer platform, where we condut reviews of newly joined employees based on the provided video leanring material.
- Here we have 2 different faces for our web application
- One for User
- One for Admin
- For User
    - User can login, Forgot password, reset password
    - User can select topics on which he wants to give the Review from the table (min 5 to max 15 topics per session)
    - User will be send to the review page where he can start giving the inreview
        - While giving the interview user can see his and bot transcription live
    - User can end the interview
    - User can also see his current progress on progress page, where he can see the reports of all of his previous sessions
- For Admin
    - Admin can the analytics, like: Total users, users completed all the review, Users In Progress, Total Sessions, Passed Sessions, Failed Sessions, User Profile Distribution in pie chart, Session Activity (Last 30 Days), Vapi Call Cost Analytics, Evaluation Cost Analytics, and Total Cost Analytics.
    - Admin can see the list of users with pagination, admin can add new user by adding details like name, email and profile 
    - Admin can delete the user from the list
    - Admin can see the user profile details, like user name, email, profile, detailed reports of previous sessiosn



---

## **Application Overview**

This is an AI-powered review platform designed to evaluate newly onboarded employees based on video learning materials. The system simulates an interactive interview environment where users respond to topic-based questions, and their performance is analyzed in real time.

The web application consists of two main interfaces:

* **User Interface**
* **Admin Interface**

---

## **User Features**

* **Authentication**

  * Secure login functionality
  * Forgot password and password reset options

* **Topic Selection**

  * Users can select review topics from a predefined list
  * Each session requires a minimum of 5 and a maximum of 15 topics

* **AI-Powered Review Session**

  * Users are guided to a review (interview) page
  * Real-time interaction with an AI reviewer
  * Live transcription of both user responses and AI prompts

* **Session Management**

  * Users can end the session at any time

* **Progress Tracking**

  * A dedicated progress page displays:

    * Performance reports from previous sessions
    * Overall progress and improvement trends

---

## **Admin Features**

* **Analytics Dashboard**

  * Key metrics and insights, including:

    * Total users
    * Users who completed all reviews
    * Users currently in progress
    * Total sessions conducted
    * Passed vs. failed sessions
    * User profile distribution (visualized via pie charts)
    * Session activity over the last 30 days
    * VAPI call cost analytics
    * Evaluation cost analytics
    * Total operational cost

* **User Management**

  * View user list with pagination
  * Add new users (name, email, profile)
  * Delete existing users

* **User Details & Reports**

  * Access individual user profiles, including:

    * Name, email, and profile information
    * Detailed reports of all previous sessions




delete user not working - done
 
allow to create new session every mode at least one - done
 
remove all the invalid values/ entries in the transcription - done
 
add multi-delete option for topics - done

add confirmation modal for deleting anything, like topics - done

option for editing the topic title / name - in-progress

add max length limits to inputs - in-progress

improve the report evaluation section for admin - done