export type Project = {
  title: string;
  description: string;
  tech: string[];
  repo: string;
  /** A demo of the project (a live page or a video), if there is one. */
  link?: string;
  inProgress?: boolean;
};

/** My projects, in the order the home page shows them. */
export const projects: Project[] = [
  {
    title: "Smart Parking System",
    inProgress: true,
    description:
      "My final-year Computer Science project, still in progress: a full-stack web app for finding, reserving and managing parking spots in real time.",
    tech: ["Full-stack", "Web app", "Final project"],
    repo: "https://github.com/Smart-Parking-CS-Project/smart-parking-system",
  },
  {
    title: "Cost Manager",
    inProgress: true,
    description:
      "A personal frontend project, still in progress: a simple app for tracking everyday expenses by category and seeing where the money goes.",
    tech: ["React", "JavaScript", "Frontend"],
    repo: "https://github.com/ofiravivi1/cost-manager-project",
  },
  {
    title: "TCP Chat App",
    description:
      "A chat server for up to five users with private messages, a terminal client and a NiceGUI web interface, plus Wireshark captures analyzing the HTTP and TCP traffic.",
    tech: ["Python", "TCP sockets", "NiceGUI", "Wireshark"],
    repo: "https://github.com/ofiravivi1/client-server-project-",
    link: "https://github.com/ofiravivi1/client-server-project-/blob/main/demo/demo.mp4",
  },
  {
    title: "Fashion MNIST Classifier",
    description:
      "A neural network built from scratch with NumPy only, with hand-written forward and backpropagation, tuned with grid search and 5-fold cross-validation. Reaches about 76% accuracy on the test set.",
    tech: ["Python", "NumPy", "Jupyter"],
    repo: "https://github.com/ofiravivi1/Machine_Learning_Project",
    link: "https://ofiravivi1.github.io/Machine_Learning_Project/demo/",
  },
];
