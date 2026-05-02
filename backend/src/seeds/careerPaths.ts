import { CareerPath } from '../models/CareerPath';
import { CareerPathModule } from '../models/CareerPathModule';

// ─── Quiz questions ────────────────────────────────────────────────────────────

export const quizQuestions = [
  {
    id: 1,
    text: 'What is your favourite subject in school?',
    options: [
      { id: 'a', text: 'Mathematics', scores: { 'ai-engineer': 3, 'quantum-computing-scientist': 3, 'machine-learning-engineer': 3, 'automation-engineer': 2, 'cloud-developer': 1 } },
      { id: 'b', text: 'Physics', scores: { 'quantum-computing-scientist': 4, 'automation-engineer': 2, 'machine-learning-engineer': 1, 'ai-engineer': 1, 'cloud-developer': 0 } },
      { id: 'c', text: 'Computer Science / IT', scores: { 'ai-engineer': 3, 'cloud-developer': 3, 'automation-engineer': 3, 'machine-learning-engineer': 2, 'quantum-computing-scientist': 1 } },
      { id: 'd', text: 'Biology / Chemistry', scores: { 'quantum-computing-scientist': 2, 'ai-engineer': 1, 'machine-learning-engineer': 1, 'automation-engineer': 0, 'cloud-developer': 0 } },
    ],
  },
  {
    id: 2,
    text: 'What do you enjoy doing in your free time?',
    options: [
      { id: 'a', text: 'Coding side projects', scores: { 'ai-engineer': 3, 'cloud-developer': 3, 'automation-engineer': 2, 'machine-learning-engineer': 3, 'quantum-computing-scientist': 1 } },
      { id: 'b', text: 'Reading science or tech books', scores: { 'quantum-computing-scientist': 3, 'ai-engineer': 2, 'machine-learning-engineer': 2, 'automation-engineer': 1, 'cloud-developer': 1 } },
      { id: 'c', text: 'Building or tinkering with electronics', scores: { 'automation-engineer': 4, 'quantum-computing-scientist': 2, 'ai-engineer': 1, 'cloud-developer': 1, 'machine-learning-engineer': 1 } },
      { id: 'd', text: 'Gaming and solving puzzles', scores: { 'ai-engineer': 3, 'machine-learning-engineer': 2, 'cloud-developer': 2, 'automation-engineer': 1, 'quantum-computing-scientist': 2 } },
    ],
  },
  {
    id: 3,
    text: 'How do you prefer to solve problems?',
    options: [
      { id: 'a', text: 'Analysing data and finding patterns', scores: { 'machine-learning-engineer': 4, 'ai-engineer': 3, 'cloud-developer': 1, 'quantum-computing-scientist': 2, 'automation-engineer': 0 } },
      { id: 'b', text: 'Theoretical thinking and proofs', scores: { 'quantum-computing-scientist': 4, 'ai-engineer': 2, 'machine-learning-engineer': 1, 'automation-engineer': 1, 'cloud-developer': 0 } },
      { id: 'c', text: 'Building and testing systems', scores: { 'automation-engineer': 4, 'cloud-developer': 3, 'machine-learning-engineer': 2, 'ai-engineer': 2, 'quantum-computing-scientist': 1 } },
      { id: 'd', text: 'Designing scalable architectures', scores: { 'cloud-developer': 4, 'machine-learning-engineer': 2, 'automation-engineer': 2, 'ai-engineer': 2, 'quantum-computing-scientist': 1 } },
    ],
  },
  {
    id: 4,
    text: 'Which of these excites you most?',
    options: [
      { id: 'a', text: 'Teaching a computer to recognise images', scores: { 'ai-engineer': 4, 'machine-learning-engineer': 3, 'quantum-computing-scientist': 1, 'cloud-developer': 1, 'automation-engineer': 1 } },
      { id: 'b', text: 'Running algorithms millions of times faster', scores: { 'quantum-computing-scientist': 4, 'machine-learning-engineer': 2, 'ai-engineer': 2, 'cloud-developer': 2, 'automation-engineer': 1 } },
      { id: 'c', text: 'Making robots do repetitive tasks automatically', scores: { 'automation-engineer': 4, 'ai-engineer': 2, 'machine-learning-engineer': 1, 'cloud-developer': 1, 'quantum-computing-scientist': 0 } },
      { id: 'd', text: 'Building apps that millions of people can use', scores: { 'cloud-developer': 4, 'machine-learning-engineer': 2, 'ai-engineer': 2, 'automation-engineer': 1, 'quantum-computing-scientist': 0 } },
    ],
  },
  {
    id: 5,
    text: 'Describe your personality:',
    options: [
      { id: 'a', text: 'Creative and curious about possibilities', scores: { 'ai-engineer': 3, 'quantum-computing-scientist': 3, 'machine-learning-engineer': 2, 'cloud-developer': 1, 'automation-engineer': 1 } },
      { id: 'b', text: 'Methodical and detail-oriented', scores: { 'machine-learning-engineer': 3, 'quantum-computing-scientist': 3, 'automation-engineer': 3, 'ai-engineer': 2, 'cloud-developer': 2 } },
      { id: 'c', text: 'Practical and results-driven', scores: { 'automation-engineer': 4, 'cloud-developer': 3, 'machine-learning-engineer': 2, 'ai-engineer': 2, 'quantum-computing-scientist': 0 } },
      { id: 'd', text: 'Big-picture strategic thinker', scores: { 'cloud-developer': 4, 'ai-engineer': 2, 'machine-learning-engineer': 2, 'quantum-computing-scientist': 2, 'automation-engineer': 1 } },
    ],
  },
  {
    id: 6,
    text: 'What kind of impact do you want to make?',
    options: [
      { id: 'a', text: 'Advance human knowledge at the frontier of science', scores: { 'quantum-computing-scientist': 4, 'ai-engineer': 3, 'machine-learning-engineer': 2, 'cloud-developer': 0, 'automation-engineer': 0 } },
      { id: 'b', text: 'Build tools that millions of everyday users rely on', scores: { 'cloud-developer': 4, 'ai-engineer': 2, 'machine-learning-engineer': 2, 'automation-engineer': 2, 'quantum-computing-scientist': 0 } },
      { id: 'c', text: 'Automate away dangerous or tedious work', scores: { 'automation-engineer': 4, 'cloud-developer': 2, 'machine-learning-engineer': 2, 'ai-engineer': 1, 'quantum-computing-scientist': 1 } },
      { id: 'd', text: 'Help organisations make better decisions with data', scores: { 'machine-learning-engineer': 4, 'ai-engineer': 3, 'cloud-developer': 2, 'automation-engineer': 1, 'quantum-computing-scientist': 2 } },
    ],
  },
  {
    id: 7,
    text: 'Which type of project sounds most appealing?',
    options: [
      { id: 'a', text: 'Building a chatbot that understands natural language', scores: { 'ai-engineer': 4, 'machine-learning-engineer': 3, 'cloud-developer': 2, 'automation-engineer': 1, 'quantum-computing-scientist': 1 } },
      { id: 'b', text: 'Simulating a molecule to discover a new drug', scores: { 'quantum-computing-scientist': 4, 'machine-learning-engineer': 2, 'ai-engineer': 2, 'automation-engineer': 0, 'cloud-developer': 0 } },
      { id: 'c', text: 'Creating a pipeline that deploys code automatically', scores: { 'automation-engineer': 4, 'cloud-developer': 3, 'machine-learning-engineer': 2, 'ai-engineer': 1, 'quantum-computing-scientist': 0 } },
      { id: 'd', text: 'Designing a system that scales to 10 million users', scores: { 'cloud-developer': 4, 'machine-learning-engineer': 2, 'automation-engineer': 2, 'ai-engineer': 2, 'quantum-computing-scientist': 1 } },
    ],
  },
  {
    id: 8,
    text: 'How comfortable are you with advanced mathematics?',
    options: [
      { id: 'a', text: 'I love it — the more abstract the better', scores: { 'quantum-computing-scientist': 4, 'machine-learning-engineer': 3, 'ai-engineer': 3, 'automation-engineer': 1, 'cloud-developer': 0 } },
      { id: 'b', text: 'Comfortable with applied maths (stats, linear algebra)', scores: { 'machine-learning-engineer': 4, 'ai-engineer': 3, 'quantum-computing-scientist': 2, 'automation-engineer': 2, 'cloud-developer': 2 } },
      { id: 'c', text: 'Prefer using tools and frameworks to do the maths', scores: { 'cloud-developer': 3, 'automation-engineer': 3, 'ai-engineer': 2, 'machine-learning-engineer': 2, 'quantum-computing-scientist': 0 } },
      { id: 'd', text: 'I prefer logic and systems thinking over maths', scores: { 'automation-engineer': 4, 'cloud-developer': 3, 'ai-engineer': 2, 'machine-learning-engineer': 1, 'quantum-computing-scientist': 0 } },
    ],
  },
  {
    id: 9,
    text: 'Which industry would you most like to work in?',
    options: [
      { id: 'a', text: 'Tech companies (Google, Amazon, OpenAI)', scores: { 'ai-engineer': 3, 'machine-learning-engineer': 3, 'cloud-developer': 3, 'automation-engineer': 2, 'quantum-computing-scientist': 1 } },
      { id: 'b', text: 'Research labs or universities', scores: { 'quantum-computing-scientist': 4, 'ai-engineer': 2, 'machine-learning-engineer': 2, 'automation-engineer': 0, 'cloud-developer': 0 } },
      { id: 'c', text: 'Manufacturing, mining, or infrastructure', scores: { 'automation-engineer': 4, 'cloud-developer': 1, 'machine-learning-engineer': 1, 'ai-engineer': 1, 'quantum-computing-scientist': 0 } },
      { id: 'd', text: 'Startups and entrepreneurship', scores: { 'cloud-developer': 3, 'ai-engineer': 3, 'automation-engineer': 2, 'machine-learning-engineer': 2, 'quantum-computing-scientist': 1 } },
    ],
  },
  {
    id: 10,
    text: 'How do you prefer to work?',
    options: [
      { id: 'a', text: 'Deeply focused on research for long periods', scores: { 'quantum-computing-scientist': 4, 'machine-learning-engineer': 2, 'ai-engineer': 2, 'automation-engineer': 1, 'cloud-developer': 0 } },
      { id: 'b', text: 'Fast-paced, shipping features and iterating quickly', scores: { 'cloud-developer': 4, 'automation-engineer': 3, 'ai-engineer': 2, 'machine-learning-engineer': 2, 'quantum-computing-scientist': 0 } },
      { id: 'c', text: 'Experimenting and testing hypotheses with data', scores: { 'machine-learning-engineer': 4, 'ai-engineer': 3, 'quantum-computing-scientist': 2, 'cloud-developer': 1, 'automation-engineer': 1 } },
      { id: 'd', text: 'Solving infrastructure problems at scale', scores: { 'cloud-developer': 4, 'machine-learning-engineer': 2, 'automation-engineer': 3, 'ai-engineer': 1, 'quantum-computing-scientist': 0 } },
    ],
  },
  {
    id: 11,
    text: 'Which skill would you most like to master?',
    options: [
      { id: 'a', text: 'Training neural networks and tuning models', scores: { 'ai-engineer': 4, 'machine-learning-engineer': 4, 'quantum-computing-scientist': 1, 'cloud-developer': 1, 'automation-engineer': 0 } },
      { id: 'b', text: 'Programming quantum circuits in Qiskit', scores: { 'quantum-computing-scientist': 5, 'ai-engineer': 1, 'machine-learning-engineer': 1, 'cloud-developer': 0, 'automation-engineer': 0 } },
      { id: 'c', text: 'Writing automation scripts and CI/CD pipelines', scores: { 'automation-engineer': 5, 'cloud-developer': 3, 'machine-learning-engineer': 2, 'ai-engineer': 1, 'quantum-computing-scientist': 0 } },
      { id: 'd', text: 'Architecting cloud infrastructure on AWS', scores: { 'cloud-developer': 5, 'automation-engineer': 2, 'machine-learning-engineer': 2, 'ai-engineer': 1, 'quantum-computing-scientist': 0 } },
    ],
  },
  {
    id: 12,
    text: 'What is your 10-year career goal?',
    options: [
      { id: 'a', text: 'Lead an AI research team at a top company or university', scores: { 'ai-engineer': 4, 'machine-learning-engineer': 3, 'quantum-computing-scientist': 2, 'cloud-developer': 0, 'automation-engineer': 0 } },
      { id: 'b', text: 'Publish breakthroughs in quantum computing', scores: { 'quantum-computing-scientist': 5, 'ai-engineer': 1, 'machine-learning-engineer': 1, 'cloud-developer': 0, 'automation-engineer': 0 } },
      { id: 'c', text: 'Run engineering at a high-growth tech startup', scores: { 'cloud-developer': 4, 'automation-engineer': 3, 'machine-learning-engineer': 2, 'ai-engineer': 2, 'quantum-computing-scientist': 0 } },
      { id: 'd', text: 'Build automated systems that transform an industry', scores: { 'automation-engineer': 4, 'machine-learning-engineer': 3, 'ai-engineer': 2, 'cloud-developer': 2, 'quantum-computing-scientist': 1 } },
    ],
  },
];

// ─── Career path seed data ─────────────────────────────────────────────────────

const CAREER_PATHS = [
  {
    title: 'AI Engineer',
    slug: 'ai-engineer',
    description:
      'Artificial Intelligence Engineers design, build, and deploy AI systems that can learn, reason, and solve complex problems. From voice assistants to self-driving cars, AI engineers are shaping the future of technology. This path covers Python programming, machine learning fundamentals, neural networks, and deployment of AI applications.',
    pointsReward: 500,
    modules: [
      {
        order: 1,
        title: 'Introduction to Python for AI',
        description:
          "Learn Python fundamentals including data structures, functions, and libraries like NumPy and Pandas that form the backbone of AI development. You'll write your first data manipulation scripts and understand why Python is the language of choice for AI engineers.",
        estimatedHours: 4,
      },
      {
        order: 2,
        title: 'Machine Learning Fundamentals',
        description:
          "Explore supervised and unsupervised learning algorithms. Understand regression, classification, clustering, and how models learn from data. You'll implement a linear regression model from scratch and use scikit-learn for practical exercises.",
        estimatedHours: 6,
      },
      {
        order: 3,
        title: 'Neural Networks & Deep Learning',
        description:
          'Dive into artificial neural networks, activation functions, backpropagation, and gradient descent. Build your first neural network using TensorFlow/Keras to classify images from the MNIST dataset.',
        estimatedHours: 8,
      },
      {
        order: 4,
        title: 'Natural Language Processing',
        description:
          'Learn how computers understand and generate human language. Cover tokenisation, embeddings, transformers, and large language models. Build a simple sentiment analysis classifier for movie reviews.',
        estimatedHours: 6,
      },
      {
        order: 5,
        title: 'Deploying AI Applications',
        description:
          'Learn to deploy machine learning models as REST APIs using FastAPI. Understand containerisation with Docker, model versioning, and monitoring production AI systems. Deploy your own image classifier to the cloud.',
        estimatedHours: 5,
      },
    ],
  },
  {
    title: 'Quantum Computing Scientist',
    slug: 'quantum-computing-scientist',
    description:
      'Quantum Computing Scientists harness the principles of quantum mechanics to build computers exponentially more powerful than classical machines. This cutting-edge field combines physics, mathematics, and computer science to solve problems once considered impossible — from drug discovery to unbreakable cryptography.',
    pointsReward: 600,
    modules: [
      {
        order: 1,
        title: 'Quantum Mechanics Foundations',
        description:
          'Understand superposition, entanglement, and quantum interference — the three pillars of quantum computing. Learn how quantum bits (qubits) differ from classical bits and why they enable massive parallel computation.',
        estimatedHours: 5,
      },
      {
        order: 2,
        title: 'Linear Algebra for Quantum Computing',
        description:
          'Master the mathematical tools behind quantum computing: vectors, matrices, tensor products, and unitary transformations. These form the language quantum algorithms are written in.',
        estimatedHours: 6,
      },
      {
        order: 3,
        title: 'Quantum Gates & Circuits',
        description:
          "Learn about quantum logic gates (Hadamard, CNOT, Toffoli) and how to combine them into quantum circuits. Use IBM's Qiskit framework to simulate your first quantum circuits on a classical computer.",
        estimatedHours: 7,
      },
      {
        order: 4,
        title: 'Quantum Algorithms',
        description:
          "Study landmark algorithms including Shor's factoring algorithm and Grover's search algorithm. Understand quantum speedup and when quantum computers outperform classical ones.",
        estimatedHours: 8,
      },
      {
        order: 5,
        title: 'Quantum Cryptography & Applications',
        description:
          'Explore quantum key distribution (QKD), post-quantum cryptography, and near-term quantum applications in optimisation, chemistry simulation, and machine learning.',
        estimatedHours: 5,
      },
    ],
  },
  {
    title: 'Automation Engineer',
    slug: 'automation-engineer',
    description:
      'Automation Engineers design and implement systems that reduce human labour through robotics, control systems, and software. From factory robots to automated testing pipelines, automation engineers make industries faster, safer, and more efficient. This path covers robotics programming, control systems, and DevOps automation.',
    pointsReward: 400,
    modules: [
      {
        order: 1,
        title: 'Introduction to Robotics & Automation',
        description:
          'Explore the history and current state of industrial automation. Learn about sensors, actuators, PLCs (Programmable Logic Controllers), and how automated systems perceive and respond to their environment.',
        estimatedHours: 4,
      },
      {
        order: 2,
        title: 'Python for Automation Scripting',
        description:
          'Write automation scripts that interact with files, APIs, databases, and operating systems. Build a web scraper, an automated email sender, and a file organiser to automate repetitive tasks.',
        estimatedHours: 5,
      },
      {
        order: 3,
        title: 'Control Systems Engineering',
        description:
          'Study feedback loops, PID controllers, and system stability. Understand how automatic control keeps a drone stable, a car in its lane, or a factory machine within spec.',
        estimatedHours: 6,
      },
      {
        order: 4,
        title: 'CI/CD & DevOps Automation',
        description:
          'Learn continuous integration and delivery pipelines. Set up automated testing, build, and deployment workflows using GitHub Actions. Understand infrastructure-as-code with Terraform basics.',
        estimatedHours: 5,
      },
      {
        order: 5,
        title: 'Industrial Robotics Programming',
        description:
          'Programme a simulated robotic arm using ROS (Robot Operating System). Plan motion paths, handle collisions, and integrate vision systems for pick-and-place automation tasks.',
        estimatedHours: 7,
      },
    ],
  },
  {
    title: 'Cloud Developer',
    slug: 'cloud-developer',
    description:
      'Cloud Developers build and manage applications that run on cloud platforms like AWS, Azure, and Google Cloud. They design scalable, resilient architectures that serve millions of users globally. This path covers cloud fundamentals, serverless computing, containers, and cloud-native application development.',
    pointsReward: 450,
    modules: [
      {
        order: 1,
        title: 'Cloud Computing Fundamentals',
        description:
          'Understand the cloud service models (IaaS, PaaS, SaaS) and deployment models (public, private, hybrid). Learn about AWS core services: EC2, S3, RDS, and the shared responsibility model for security.',
        estimatedHours: 3,
      },
      {
        order: 2,
        title: 'Serverless & Function-as-a-Service',
        description:
          'Build event-driven applications with AWS Lambda and API Gateway. Deploy a fully serverless REST API without managing any servers. Understand cold starts, concurrency limits, and cost optimisation.',
        estimatedHours: 5,
      },
      {
        order: 3,
        title: 'Containers & Kubernetes',
        description:
          'Learn Docker containerisation and orchestration with Kubernetes. Deploy a multi-container application to a Kubernetes cluster. Understand pods, services, deployments, and horizontal scaling.',
        estimatedHours: 7,
      },
      {
        order: 4,
        title: 'Cloud Databases & Storage',
        description:
          'Explore managed database services (RDS, DynamoDB, Aurora), object storage (S3), caching (ElastiCache), and CDN (CloudFront). Design a data architecture for a real-world e-commerce application.',
        estimatedHours: 5,
      },
      {
        order: 5,
        title: 'Cloud Security & Cost Optimisation',
        description:
          'Implement IAM roles and policies, VPC networking, encryption at rest and in transit. Use AWS Cost Explorer to analyse and optimise cloud spending. Prepare for the AWS Solutions Architect Associate exam.',
        estimatedHours: 6,
      },
    ],
  },
  {
    title: 'Machine Learning Engineer',
    slug: 'machine-learning-engineer',
    description:
      'Machine Learning Engineers bridge the gap between data science and software engineering. They build the infrastructure and pipelines that take ML models from research notebooks to production systems serving real users. This path covers MLOps, feature engineering, model training at scale, and production deployment.',
    pointsReward: 550,
    modules: [
      {
        order: 1,
        title: 'Data Engineering for ML',
        description:
          'Build robust data pipelines that collect, clean, and transform raw data into ML-ready features. Work with Apache Spark for distributed data processing and learn about data lakes and feature stores.',
        estimatedHours: 6,
      },
      {
        order: 2,
        title: 'Feature Engineering & Selection',
        description:
          'Master the art of transforming raw data into meaningful features that improve model performance. Learn encoding techniques, feature scaling, dimensionality reduction with PCA, and automated feature selection.',
        estimatedHours: 5,
      },
      {
        order: 3,
        title: 'Model Training at Scale',
        description:
          'Train large ML models efficiently using distributed training, GPU acceleration, and cloud ML services (AWS SageMaker). Understand hyperparameter tuning, experiment tracking with MLflow, and model registries.',
        estimatedHours: 7,
      },
      {
        order: 4,
        title: 'MLOps & Model Serving',
        description:
          'Implement ML pipelines that automate training, evaluation, and deployment. Build a model serving API, implement A/B testing for models, set up monitoring for data drift and model degradation.',
        estimatedHours: 6,
      },
      {
        order: 5,
        title: 'Responsible ML & Ethics',
        description:
          'Explore bias detection, fairness metrics, model explainability (SHAP, LIME), and the ethical implications of deploying ML systems in healthcare, finance, and criminal justice.',
        estimatedHours: 4,
      },
    ],
  },
];

export async function seedCareerPaths(): Promise<void> {
  console.log('Seeding career paths...');

  for (const pathData of CAREER_PATHS) {
    const [careerPath] = await CareerPath.findOrCreate({
      where: { slug: pathData.slug },
      defaults: {
        title: pathData.title,
        description: pathData.description,
        pointsReward: pathData.pointsReward,
        iconUrl: null,
      },
    });

    if (!careerPath.isNewRecord) {
      await careerPath.update({
        title: pathData.title,
        description: pathData.description,
        pointsReward: pathData.pointsReward,
      });
    }

    for (const moduleData of pathData.modules) {
      const existing = await CareerPathModule.findOne({
        where: { careerPathId: careerPath.id, order: moduleData.order },
      });
      if (!existing) {
        await CareerPathModule.create({
          careerPathId: careerPath.id,
          title: moduleData.title,
          description: moduleData.description,
          estimatedHours: moduleData.estimatedHours,
          order: moduleData.order,
        });
      } else {
        await existing.update({
          title: moduleData.title,
          description: moduleData.description,
          estimatedHours: moduleData.estimatedHours,
        });
      }
    }
  }

  console.log(`Seeded ${CAREER_PATHS.length} career paths with modules.`);
}
