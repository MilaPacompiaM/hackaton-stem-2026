import { User } from '../models/User';
import { Post } from '../models/Post';
import { Comment } from '../models/Comment';

export async function seedPosts(): Promise<void> {
  console.log('Seeding posts...');

  // Fetch seeded users
  const sarah = await User.findOne({ where: { email: 'sarah.chen@stemplatform.dev' } });
  const aisha = await User.findOne({ where: { email: 'aisha.patel@stemplatform.dev' } });
  const maria = await User.findOne({ where: { email: 'maria.santos@stemplatform.dev' } });
  const priya = await User.findOne({ where: { email: 'priya.nair@stemplatform.dev' } });
  const emma = await User.findOne({ where: { email: 'emma.thompson@student.dev' } });
  const liam = await User.findOne({ where: { email: 'liam.nguyen@student.dev' } });
  const olivia = await User.findOne({ where: { email: 'olivia.kowalski@student.dev' } });
  const noah = await User.findOne({ where: { email: 'noah.williams@student.dev' } });

  if (!sarah || !aisha || !maria || !priya || !emma || !liam || !olivia || !noah) {
    console.warn('Some users not found — skipping post seeding. Run user seed first.');
    return;
  }

  const postsData = [
    {
      author: sarah,
      title: 'My Journey into AI: From PhD to Industry',
      body: `When I started my PhD in computer vision back in 2012, "artificial intelligence" wasn't even the term we used — we talked about "machine learning" and "pattern recognition". GPUs were just starting to be used for deep learning, and the field was about to explode.

My first industry role was at a mid-size robotics company where I quickly learned that the gap between academic research and production systems is enormous. Models that achieved state-of-the-art results in papers would fall apart in real environments — inconsistent lighting, edge cases, distribution shifts.

The biggest lesson I've taken into mentoring: theoretical knowledge is essential, but so is engineering discipline. If you're a student interested in AI, don't just do Kaggle competitions. Learn software engineering best practices. Learn how to write clean, testable code. Learn how to deploy things.

The AI engineers who stand out aren't just the ones who can train models — they're the ones who understand the full lifecycle from data collection to production monitoring. That's what I try to instil in my mentees.`,
      comments: [
        {
          author: emma,
          body: "Dr. Chen, this is so inspiring! I've been wondering whether to focus more on maths and theory or on coding skills. It sounds like I need both — would you say a strong calculus and linear algebra foundation is still essential even if I want to work in industry?",
        },
        {
          author: liam,
          body: "I really appreciate this perspective. We hear so much about 'just learning Python and starting with Keras' but the engineering discipline side is rarely talked about in school. Do you think a computer science degree is necessary, or can someone with a physics background make the transition?",
        },
      ],
    },
    {
      author: aisha,
      title: 'What It\'s Actually Like to Work in Quantum Computing Research',
      body: `Quantum computing is simultaneously one of the most exciting and most misunderstood fields in technology today. Headlines oscillate between "quantum computers will break all encryption tomorrow" and "quantum computers are useless hype." The reality, as usual, is far more nuanced.

I work on quantum algorithms — specifically on near-term algorithms that can run on today's noisy intermediate-scale quantum (NISQ) devices. The machines we work with have 50–100 qubits, but they're far from error-free. Most of my day is spent designing circuits that extract useful information despite that noise.

What surprises most students is how much classical computing is involved. Quantum algorithms are typically hybrid — a quantum subroutine called from a classical optimisation loop. You absolutely need to be comfortable with Python, numerical computing, and optimisation theory.

The mathematical demands are real. If you're considering this field, invest heavily in linear algebra and complex analysis. But don't be discouraged — the concepts click faster than you'd expect once you start working with Qiskit or Cirq and can visualise what's happening on the Bloch sphere.

The community is small and genuinely welcoming. There's a real sense that we're building something history will remember.`,
      comments: [
        {
          author: liam,
          body: "This is exactly what I needed to read! My school counsellor told me quantum computing wasn't a realistic career path for a 16-year-old to aim for. Are there university courses you'd recommend I look into now to build the right foundations?",
        },
        {
          author: noah,
          body: "I find the intersection of quantum computing and drug discovery fascinating — especially for protein folding problems. Do you think there will be a role for biomedical engineers in the quantum space, or is it mostly physicists and computer scientists?",
        },
      ],
    },
    {
      author: maria,
      title: 'How Cloud Computing Completely Changed My Career Trajectory',
      body: `I graduated with a computer science degree in 2010 and got my first job doing on-premise server administration. If you'd told me then that within a decade I'd be architecting systems serving millions of users without owning a single physical server, I wouldn't have believed you.

The cloud revolution didn't happen overnight — it was a gradual shift. I remember the first AWS project I worked on, migrating a legacy monolith to EC2. It felt like just "renting servers." But then I discovered auto-scaling, and then Lambda, and my understanding of what was possible completely transformed.

The career leverage is real: cloud skills are in extraordinary demand, and they compound. Once you understand AWS deeply, picking up Azure or GCP takes weeks, not years. Certifications matter — the AWS Solutions Architect Associate was a genuine turning point in my career, not just a credential.

For students looking at this path: start with the free tier. Build things. Break things. The AWS Free Tier is genuinely generous for learning, and the documentation is excellent. Deploy a static site, then a database-backed app, then add a Lambda function. Each step teaches you something the documentation alone can't.

The most underrated skill in cloud? Cost optimisation. Understanding the economics of cloud services — when to use spot instances, when reserved capacity makes sense, how to right-size — is what separates a good cloud engineer from a great one.`,
      comments: [
        {
          author: olivia,
          body: "Maria, thank you so much for this! I've been teaching myself AWS using the free tier and have got as far as hosting a static React app on S3 with CloudFront. My next step is adding a backend — would you recommend starting with EC2 or jumping straight to serverless with Lambda?",
        },
        {
          author: emma,
          body: "The certifications question is something I keep seeing debated online — some people say they're just checkbox exercises, others say they're transformative. Would you recommend the cloud practitioner cert first, or jump straight to Solutions Architect Associate?",
        },
      ],
    },
    {
      author: priya,
      title: 'Women in STEM: Navigating the Path and Paying It Forward',
      body: `When I started my biomedical engineering degree, I was one of three women in a cohort of 40. By third year, I was the only one. That statistic has stuck with me throughout my career.

I don't want to write a piece that's purely about barriers — those exist, are real, and deserve their own conversation. But what I want to share today is about the moments that kept me going, and why mentorship has become the most meaningful part of my professional life.

The mentor who changed everything for me was a researcher I met at a conference in my second year. She didn't offer me a job or a connection. She just talked to me like I belonged there. She asked about my research with genuine curiosity. That 20-minute conversation recalibrated my sense of possibility.

Since joining this platform, I've worked with several mentees who remind me of my younger self — brilliant, uncertain, trying to figure out if there's a place for them in STEM. My message is always the same: the uncertainty you feel isn't evidence that you don't belong. It's evidence that you care.

Biomedical engineering specifically has made enormous strides in diversity, partly because the field inherently attracts people driven by human impact. If you're drawn to the intersection of biology, medicine, and engineering, there has never been a more exciting time to enter the field. The work we're doing on neural prosthetics, lab-on-chip diagnostics, and gene therapy delivery systems is genuinely going to transform what it means to be human.

To every young woman reading this on the platform: you're not behind. You're exactly where you need to be.`,
      comments: [
        {
          author: olivia,
          body: "Dr. Nair, thank you for writing this. I study at an all-girls school so my STEM classes feel supportive, but I'm nervous about what university will look like. Knowing that there are people like you in the field — and on this platform — makes a real difference.",
        },
        {
          author: noah,
          body: "I'm a guy, but I want to say this post resonated with me too. My sister wants to go into engineering but has been discouraged by relatives. I'm going to share this with her — the reminder that uncertainty isn't the same as not belonging is something everyone needs to hear.",
        },
      ],
    },
  ];

  let postCount = 0;
  let commentCount = 0;

  for (const postData of postsData) {
    const existingPost = await Post.findOne({
      where: { authorId: postData.author.id, title: postData.title },
    });

    if (!existingPost) {
      const post = await Post.create({
        authorId: postData.author.id,
        title: postData.title,
        body: postData.body,
        imageUrl: null,
      });
      postCount++;

      for (const commentData of postData.comments) {
        await Comment.create({
          postId: post.id,
          authorId: commentData.author.id,
          body: commentData.body,
        });
        commentCount++;
      }
    }
  }

  console.log(`Seeded ${postCount} posts and ${commentCount} comments.`);
}
