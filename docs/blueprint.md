# **App Name**: Cymbal Retail Virtual Try-On

## Core Features:

- Audience Hero & Engagement: Displays event title 'Virtual Try-On' using MUI Typography 'h2' and a 'Get Started' contained button for mobile users to initiate their experience.
- Selfie & Contact Submission: Allows mobile users to optionally provide their email via an MUI TextField and upload a selfie for virtual try-on, with direct integration to Firebase Storage.
- Virtual Try-On Generation Tool: Processes uploaded user selfies through a generative AI tool to create personalized virtual try-on images and videos tailored for the event.
- Progress & Result Delivery: Shows a 'Magic in Progress' screen with an MUI LinearProgress bar and a queue position counter, followed by displaying the generated try-on image and video within an MUI Card, with a secondary 'Download' button.
- Live Showcase Carousel: Presents a full-screen, automatically cycling image carousel of 6 high-resolution event photos for the large screen view, using an MUI Fade transition every 4 seconds, fetching images from the 'assets' collection in Firestore.
- Dynamic Grid & Focus Mode: Displays additional event images from the 'assets' collection in an MUI Grid container (3 columns) that fades in on scroll. Includes a 'Focus Mode' switch to scale up a random grid item every 4 seconds using MUI's sx transform props.
- Curated Video Loop: Features a top-right IconButton to toggle a full-screen video player that continuously cycles through video URLs from the 'generated_videos' collection in Firestore, for the big screen experience.

## Style Guidelines:

- Primary color: A sophisticated blue-grey (#507280) for interactive elements and key typography, evoking a sense of calm technology and professionalism for a grand event.
- Background color: A very subtle, cool-toned white (#F3F6F7), providing a clean, spacious canvas that keeps the visual focus on the 'Virtual Try-On' content without being stark.
- Accent color: A modern blue-violet (#667FE6) to highlight critical calls to action like 'Get Started' and 'Download', offering a refined yet noticeable contrast.
- Headline font: 'Space Grotesk' (sans-serif) for its modern, slightly techy aesthetic, perfectly suiting the 'Virtual Try-On' theme and capturing audience attention for a big event.
- Body font: 'Inter' (sans-serif) for exceptional readability and a neutral, objective feel across all text, ensuring clarity for mobile forms and large screen descriptions.
- Use minimalist, clean line icons (e.g., VideoIcon, Download, and general navigation elements) that complement the modern MUI aesthetic, ensuring visual harmony and clear functionality.
- Mobile View ('/audience'): Responsive, vertically aligned content flow with ample padding and centered elements for optimal one-handed interaction and clear information hierarchy. Big Screen View ('/showcase'): Full-bleed visual sections with dynamic, responsive grids that adapt to screen dimensions for an immersive viewing experience.
- Employ smooth MUI Fade transitions for image carousels and grid item appearances, subtle scaling effects for 'Focus Mode', and gentle progress bar animations to convey status updates seamlessly to the user.