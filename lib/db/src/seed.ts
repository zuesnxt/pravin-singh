import { db } from "./index";
import {
  studentsTable,
  learningPathsTable,
  sessionsTable,
  messagesTable,
  quizzesTable,
  quizQuestionsTable,
  coursesTable,
} from "./schema";

const students = [
  {
    name: "Aisha Rahman",
    age: 22,
    educationLevel: "Undergraduate",
    subject: "Machine Learning",
    currentLevel: "Intermediate",
    goal: "Master ML algorithms and apply them to real-world problems",
    examDate: "2025-06-15",
    weakTopics: ["Overfitting", "Regularization", "Cross-validation"],
    previousScores: [62, 70, 75, 78, 82],
    preferredLearningStyle: "Visual",
    availableStudyHoursPerWeek: 15,
  },
  {
    name: "Marcus Chen",
    age: 25,
    educationLevel: "Graduate",
    subject: "Deep Learning",
    currentLevel: "Advanced",
    goal: "Publish research on transformer architectures",
    examDate: "2025-07-20",
    weakTopics: ["Vanishing Gradients", "Attention Mechanisms"],
    previousScores: [78, 82, 85, 88, 91],
    preferredLearningStyle: "Reading-Writing",
    availableStudyHoursPerWeek: 20,
  },
  {
    name: "Priya Sharma",
    age: 21,
    educationLevel: "Undergraduate",
    subject: "Natural Language Processing",
    currentLevel: "Beginner",
    goal: "Build NLP applications for language understanding",
    examDate: "2025-08-10",
    weakTopics: ["Tokenization", "Embeddings", "Attention", "Named Entity Recognition", "Sentiment Analysis"],
    previousScores: [45, 52, 58, 61],
    preferredLearningStyle: "Kinesthetic",
    availableStudyHoursPerWeek: 10,
  },
  {
    name: "James O'Sullivan",
    age: 29,
    educationLevel: "Professional",
    subject: "Machine Learning",
    currentLevel: "Advanced",
    goal: "Become a lead ML engineer at a top tech company",
    examDate: "2025-05-30",
    weakTopics: ["Bayesian Methods", "Ensemble Techniques"],
    previousScores: [80, 84, 87, 90, 93],
    preferredLearningStyle: "Auditory",
    availableStudyHoursPerWeek: 12,
  },
  {
    name: "Sofia Espinoza",
    age: 23,
    educationLevel: "Undergraduate",
    subject: "Deep Learning",
    currentLevel: "Intermediate",
    goal: "Specialize in computer vision and image recognition",
    examDate: "2025-07-01",
    weakTopics: ["Recurrent Networks", "Time Series"],
    previousScores: [65, 70, 74, 79, 83],
    preferredLearningStyle: "Visual",
    availableStudyHoursPerWeek: 14,
  },
  {
    name: "David Okafor",
    age: 26,
    educationLevel: "Graduate",
    subject: "Machine Learning",
    currentLevel: "Intermediate",
    goal: "Apply ML to healthcare diagnostics",
    examDate: "2025-09-15",
    weakTopics: ["Feature Engineering", "Dimensionality Reduction"],
    previousScores: [68, 73, 76, 80],
    preferredLearningStyle: "Reading-Writing",
    availableStudyHoursPerWeek: 18,
  },
  {
    name: "Emily Zhang",
    age: 24,
    educationLevel: "Graduate",
    subject: "Natural Language Processing",
    currentLevel: "Advanced",
    goal: "Build multilingual AI systems for low-resource languages",
    examDate: "2025-06-25",
    weakTopics: ["Transformer Fine-tuning", "Low-resource NLP"],
    previousScores: [79, 83, 86, 89, 92],
    preferredLearningStyle: "Reading-Writing",
    availableStudyHoursPerWeek: 16,
  },
  {
    name: "Rahul Patel",
    age: 20,
    educationLevel: "Undergraduate",
    subject: "Machine Learning",
    currentLevel: "Beginner",
    goal: "Understand the mathematical foundations of ML",
    examDate: "2025-08-20",
    weakTopics: ["Linear Algebra", "Probability Theory", "Gradient Descent"],
    previousScores: [40, 48, 55, 60],
    preferredLearningStyle: "Visual",
    availableStudyHoursPerWeek: 8,
  },
  {
    name: "Layla Hosseini",
    age: 27,
    educationLevel: "Professional",
    subject: "Deep Learning",
    currentLevel: "Intermediate",
    goal: "Build generative AI models for creative applications",
    examDate: "2025-10-01",
    weakTopics: ["GANs", "Variational Autoencoders"],
    previousScores: [70, 75, 78, 82, 85],
    preferredLearningStyle: "Kinesthetic",
    availableStudyHoursPerWeek: 13,
  },
  {
    name: "Carlos Mendez",
    age: 22,
    educationLevel: "Undergraduate",
    subject: "Natural Language Processing",
    currentLevel: "Beginner",
    goal: "Develop chatbots and conversational AI systems",
    examDate: "2025-08-05",
    weakTopics: ["POS Tagging", "Dependency Parsing", "Coreference Resolution"],
    previousScores: [42, 50, 57, 63],
    preferredLearningStyle: "Auditory",
    availableStudyHoursPerWeek: 9,
  },
];

const courses = [
  {
    title: "Machine Learning Fundamentals",
    subject: "Machine Learning",
    description: "A comprehensive introduction to machine learning algorithms, statistical methods, and practical applications. Covers supervised, unsupervised, and reinforcement learning paradigms.",
    level: "Beginner",
    totalHours: 40,
    topicCount: 14,
    tags: ["ML", "Algorithms", "Statistics"],
    modules: [
      {
        id: "ml-m1",
        title: "Mathematical Foundations",
        topics: [
          { key: "ml-linear-algebra", title: "Linear Algebra for ML" },
          { key: "ml-probability", title: "Probability & Statistics" },
          { key: "ml-calculus", title: "Calculus & Optimization" },
        ],
      },
      {
        id: "ml-m2",
        title: "Supervised Learning",
        topics: [
          { key: "ml-linear-regression", title: "Linear Regression" },
          { key: "ml-logistic-regression", title: "Logistic Regression" },
          { key: "ml-decision-trees", title: "Decision Trees & Random Forests" },
          { key: "ml-svm", title: "Support Vector Machines" },
        ],
      },
      {
        id: "ml-m3",
        title: "Model Evaluation",
        topics: [
          { key: "ml-overfitting", title: "Overfitting & Regularization" },
          { key: "ml-cross-validation", title: "Cross-Validation Techniques" },
          { key: "ml-metrics", title: "Evaluation Metrics" },
        ],
      },
      {
        id: "ml-m4",
        title: "Unsupervised Learning",
        topics: [
          { key: "ml-clustering", title: "Clustering Algorithms" },
          { key: "ml-dimensionality", title: "Dimensionality Reduction" },
          { key: "ml-anomaly", title: "Anomaly Detection" },
          { key: "ml-feature-eng", title: "Feature Engineering" },
        ],
      },
    ],
  },
  {
    title: "Deep Learning Mastery",
    subject: "Deep Learning",
    description: "An in-depth exploration of neural networks, from perceptrons to transformers. Covers CNNs, RNNs, GANs, and modern deep learning architectures with PyTorch implementations.",
    level: "Intermediate",
    totalHours: 55,
    topicCount: 15,
    tags: ["Deep Learning", "PyTorch", "CNN"],
    modules: [
      {
        id: "dl-m1",
        title: "Neural Network Foundations",
        topics: [
          { key: "dl-perceptrons", title: "Perceptrons & MLPs" },
          { key: "dl-backprop", title: "Backpropagation" },
          { key: "dl-activation", title: "Activation Functions" },
          { key: "dl-vanishing", title: "Vanishing Gradient Problem" },
        ],
      },
      {
        id: "dl-m2",
        title: "Convolutional Networks",
        topics: [
          { key: "dl-conv", title: "Convolutional Neural Networks" },
          { key: "dl-pooling", title: "Pooling & Feature Maps" },
          { key: "dl-transfer", title: "Transfer Learning" },
        ],
      },
      {
        id: "dl-m3",
        title: "Recurrent Networks",
        topics: [
          { key: "dl-rnn", title: "Recurrent Neural Networks" },
          { key: "dl-lstm", title: "LSTM & GRU" },
          { key: "dl-timeseries", title: "Time Series Forecasting" },
        ],
      },
      {
        id: "dl-m4",
        title: "Generative Models",
        topics: [
          { key: "dl-autoencoders", title: "Autoencoders" },
          { key: "dl-vae", title: "Variational Autoencoders" },
          { key: "dl-gans", title: "Generative Adversarial Networks" },
          { key: "dl-diffusion", title: "Diffusion Models" },
          { key: "dl-attention", title: "Attention Mechanisms" },
        ],
      },
    ],
  },
  {
    title: "Transformer Architecture and Attention",
    subject: "Natural Language Processing",
    description: "A deep dive into transformer architectures, multi-head attention, BERT, GPT, and modern large language models. Covers fine-tuning and practical NLP applications.",
    level: "Advanced",
    totalHours: 35,
    topicCount: 11,
    tags: ["Transformers", "Attention", "BERT"],
    modules: [
      {
        id: "tf-m1",
        title: "Attention Foundations",
        topics: [
          { key: "tf-self-attention", title: "Self-Attention Mechanism" },
          { key: "tf-multi-head", title: "Multi-Head Attention" },
          { key: "tf-positional", title: "Positional Encoding" },
        ],
      },
      {
        id: "tf-m2",
        title: "Transformer Architecture",
        topics: [
          { key: "tf-encoder", title: "Encoder Architecture" },
          { key: "tf-decoder", title: "Decoder Architecture" },
          { key: "tf-bert", title: "BERT & Masked Language Modeling" },
          { key: "tf-gpt", title: "GPT & Causal Language Modeling" },
        ],
      },
      {
        id: "tf-m3",
        title: "Advanced Topics",
        topics: [
          { key: "tf-finetune", title: "Fine-tuning Pre-trained Models" },
          { key: "tf-lowresource", title: "Low-resource NLP" },
          { key: "tf-efficiency", title: "Efficient Transformers" },
          { key: "tf-multimodal", title: "Multimodal Transformers" },
        ],
      },
    ],
  },
  {
    title: "Natural Language Processing",
    subject: "Natural Language Processing",
    description: "From text preprocessing to advanced NLP pipelines. Covers tokenization, embeddings, sentiment analysis, named entity recognition, machine translation, and modern NLP frameworks.",
    level: "Intermediate",
    totalHours: 45,
    topicCount: 15,
    tags: ["NLP", "Text", "BERT"],
    modules: [
      {
        id: "nlp-m1",
        title: "Text Preprocessing",
        topics: [
          { key: "nlp-tokenization", title: "Tokenization" },
          { key: "nlp-normalization", title: "Text Normalization" },
          { key: "nlp-pos", title: "POS Tagging" },
          { key: "nlp-dependency", title: "Dependency Parsing" },
        ],
      },
      {
        id: "nlp-m2",
        title: "Word Representations",
        topics: [
          { key: "nlp-bow", title: "Bag of Words & TF-IDF" },
          { key: "nlp-word2vec", title: "Word2Vec & GloVe" },
          { key: "nlp-embeddings", title: "Contextual Embeddings" },
        ],
      },
      {
        id: "nlp-m3",
        title: "NLP Tasks",
        topics: [
          { key: "nlp-sentiment", title: "Sentiment Analysis" },
          { key: "nlp-ner", title: "Named Entity Recognition" },
          { key: "nlp-coref", title: "Coreference Resolution" },
          { key: "nlp-qa", title: "Question Answering" },
        ],
      },
      {
        id: "nlp-m4",
        title: "Advanced NLP",
        topics: [
          { key: "nlp-translation", title: "Machine Translation" },
          { key: "nlp-summarization", title: "Text Summarization" },
          { key: "nlp-generation", title: "Text Generation" },
          { key: "nlp-dialogue", title: "Dialogue Systems" },
        ],
      },
    ],
  },
];

const sampleLearningPath = {
  phases: [
    {
      phaseNumber: 1,
      title: "Foundation & Weak Areas",
      topics: ["Core Fundamentals", "Addressing Weak Topics"],
      learningObjectives: ["Identify knowledge gaps", "Build solid foundational understanding", "Review prerequisite concepts"],
      studyHours: 10,
      practiceType: "Conceptual exercises and reading",
      masteryCheckpoint: "Complete 5 practice problems with 75% accuracy",
      bloomsLevel: "Remember & Understand",
    },
    {
      phaseNumber: 2,
      title: "Core Concepts Deep Dive",
      topics: ["Primary Subject Topics", "Mathematical Foundations"],
      learningObjectives: ["Understand key algorithms in depth", "Apply mathematical reasoning", "Connect theoretical concepts"],
      studyHours: 15,
      practiceType: "Problem sets and worked examples",
      masteryCheckpoint: "Solve 10 problems with 80% accuracy",
      bloomsLevel: "Apply",
    },
    {
      phaseNumber: 3,
      title: "Applied Practice",
      topics: ["Practical Implementation", "Case Studies"],
      learningObjectives: ["Implement algorithms from scratch", "Analyze real datasets", "Build working solutions"],
      studyHours: 12,
      practiceType: "Coding exercises and projects",
      masteryCheckpoint: "Complete a mini-project with working code",
      bloomsLevel: "Analyze",
    },
    {
      phaseNumber: 4,
      title: "Advanced Topics",
      topics: ["Advanced Techniques", "Current Research"],
      learningObjectives: ["Understand advanced methods", "Evaluate trade-offs", "Read recent papers"],
      studyHours: 10,
      practiceType: "Research reading and implementation",
      masteryCheckpoint: "Summarize a research paper and implement key ideas",
      bloomsLevel: "Evaluate",
    },
    {
      phaseNumber: 5,
      title: "Exam Preparation",
      topics: ["Comprehensive Review", "Mock Exams"],
      learningObjectives: ["Consolidate all learning", "Identify remaining gaps", "Build exam confidence"],
      studyHours: 8,
      practiceType: "Mock exams and timed practice",
      masteryCheckpoint: "Score 85% on a full mock exam",
      bloomsLevel: "Create & Evaluate",
    },
  ],
  revisionStrategy: "Use spaced repetition: review weak topics every 2 days, stronger topics weekly. Dedicate the last hour of each session to reviewing previous material. Create summary notes for each topic.",
};

async function seed() {
  console.log("Seeding database...");

  const existingStudents = await db.select().from(studentsTable);
  if (existingStudents.length > 0) {
    console.log("Database already seeded, skipping...");
    process.exit(0);
  }

  const insertedStudents = await db.insert(studentsTable).values(students).returning();
  console.log(`Inserted ${insertedStudents.length} students`);

  for (const student of insertedStudents) {
    await db.insert(learningPathsTable).values({
      studentId: student.id,
      phases: sampleLearningPath.phases,
      revisionStrategy: sampleLearningPath.revisionStrategy,
    });

    const [session1] = await db.insert(sessionsTable).values({
      studentId: student.id,
      topic: (student.weakTopics as string[])[0] ?? "Core Concepts",
      subject: student.subject,
    }).returning();

    await db.insert(messagesTable).values([
      {
        sessionId: session1.id,
        role: "user",
        content: `Can you explain ${(student.weakTopics as string[])[0] ?? "the core concepts"} in ${student.subject}?`,
      },
      {
        sessionId: session1.id,
        role: "assistant",
        content: `Great question! ${(student.weakTopics as string[])[0] ?? "This topic"} is a fundamental concept in ${student.subject}. Let me break it down for you step by step.\n\nFirst, let's understand the core idea: this involves understanding how data is processed and transformed. The key insight is that we're trying to optimize a function that maps inputs to outputs.\n\nHere's a simple analogy: think of it like fitting a curve through a set of data points. The algorithm tries to find the best parameters that minimize the error between predictions and actual values.\n\nWould you like me to go through a worked example?`,
      },
      {
        sessionId: session1.id,
        role: "user",
        content: "Yes, please show me a worked example!",
      },
      {
        sessionId: session1.id,
        role: "assistant",
        content: `Of course! Let's work through a concrete example.\n\n**Step 1:** Start with a simple dataset with 5 data points.\n\n**Step 2:** Initialize the parameters randomly.\n\n**Step 3:** For each iteration, compute the loss using the mean squared error:\n  Loss = (1/n) × Σ(y_pred - y_actual)²\n\n**Step 4:** Update the parameters using the gradient:\n  θ = θ - α × ∂Loss/∂θ\n\n**Step 5:** Repeat until convergence.\n\nThe key insight here is that we're doing gradient descent to find the minimum of the loss function. Does this make sense? Try implementing this yourself with a small dataset!`,
      },
    ]);

    const [session2] = await db.insert(sessionsTable).values({
      studentId: student.id,
      topic: "Study Strategy",
      subject: student.subject,
    }).returning();

    await db.insert(messagesTable).values([
      {
        sessionId: session2.id,
        role: "user",
        content: `How should I structure my study plan for ${student.subject} given my ${student.availableStudyHoursPerWeek} hours per week?`,
      },
      {
        sessionId: session2.id,
        role: "assistant",
        content: `With ${student.availableStudyHoursPerWeek} hours per week, here's an optimized study plan for ${student.subject}:\n\n**Daily Schedule:**\n- ${Math.ceil(student.availableStudyHoursPerWeek / 5)} hours on weekdays\n- Focus on one topic per session\n\n**Weekly Structure:**\n- Days 1-2: New concept introduction\n- Days 3-4: Practice problems\n- Day 5: Review and consolidation\n\n**Priority Areas** (based on your weak topics):\n${(student.weakTopics as string[]).map((t, i) => `${i + 1}. ${t}`).join("\n")}\n\n**Recommended Resources:**\n- Start with conceptual understanding\n- Then move to practical implementation\n- Use spaced repetition for retention\n\nRemember: Quality of study matters more than quantity!`,
      },
    ]);

    const [quiz1] = await db.insert(quizzesTable).values({
      studentId: student.id,
      topic: (student.weakTopics as string[])[0] ?? "Core Concepts",
      subject: student.subject,
      difficulty: "Medium",
      questionCount: 5,
      score: String(Math.random() * 30 + 55),
      completedAt: new Date().toISOString(),
    }).returning();

    await db.insert(quizQuestionsTable).values([
      {
        quizId: quiz1.id,
        questionNumber: 1,
        section: "Conceptual",
        question: `What is the main purpose of ${(student.weakTopics as string[])[0] ?? "regularization"} in ${student.subject}?`,
        options: ["To increase model complexity", "To prevent overfitting", "To speed up training", "To reduce dataset size"],
        marks: 2,
        correctAnswer: "To prevent overfitting",
        userAnswer: "To prevent overfitting",
        isCorrect: "true",
      },
      {
        quizId: quiz1.id,
        questionNumber: 2,
        section: "Applied",
        question: `Which technique is most effective for dealing with ${(student.weakTopics as string[])[0] ?? "high-dimensional data"}?`,
        options: ["Increasing learning rate", "Adding more layers", "Applying L2 regularization", "Removing all features"],
        marks: 3,
        correctAnswer: "Applying L2 regularization",
        userAnswer: "Adding more layers",
        isCorrect: "false",
      },
    ]);

    const [quiz2] = await db.insert(quizzesTable).values({
      studentId: student.id,
      topic: "Fundamentals",
      subject: student.subject,
      difficulty: "Easy",
      questionCount: 5,
      score: String(Math.random() * 20 + 70),
      completedAt: new Date().toISOString(),
    }).returning();

    await db.insert(quizQuestionsTable).values([
      {
        quizId: quiz2.id,
        questionNumber: 1,
        section: "Conceptual",
        question: `Which of the following best describes ${student.subject}?`,
        options: [
          "A type of programming language",
          "A branch of AI that learns from data",
          "A database management system",
          "A web development framework",
        ],
        marks: 1,
        correctAnswer: "A branch of AI that learns from data",
        userAnswer: "A branch of AI that learns from data",
        isCorrect: "true",
      },
    ]);

    const [quiz3] = await db.insert(quizzesTable).values({
      studentId: student.id,
      topic: student.subject + " Applications",
      subject: student.subject,
      difficulty: "Hard",
      questionCount: 8,
      score: String(Math.random() * 25 + 60),
      completedAt: new Date().toISOString(),
    }).returning();

    await db.insert(quizQuestionsTable).values([
      {
        quizId: quiz3.id,
        questionNumber: 1,
        section: "Analytical",
        question: "Compare the trade-offs between model complexity and generalization. When should you prefer a simpler model?",
        options: null,
        marks: 5,
        correctAnswer: "When the dataset is small, noisy, or you need interpretability",
        userAnswer: "Simpler models generalize better with small data",
        isCorrect: "true",
      },
    ]);
  }

  console.log("Inserting courses...");
  await db.insert(coursesTable).values(courses);
  console.log("Courses inserted");

  console.log("Seeding complete!");
  process.exit(0);
}

seed().catch((err) => {
  console.error("Seed error:", err);
  process.exit(1);
});
