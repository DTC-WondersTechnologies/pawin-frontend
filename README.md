# PAWIN Frontend

This is the frontend for the PAWIN (Pan African Women in Innovation) platform, built with Next.js 13+ and TypeScript.

## 🚀 Features

- **Modern UI** built with Tailwind CSS
- **Fully Responsive** design for all devices
- **Interactive Components** with smooth animations
- **Optimized Performance** with Next.js 13+ features
- **Type Safety** with TypeScript
- **SEO Optimized** with Next.js SEO features

## 🛠 Tech Stack

- **Framework**: Next.js 13+ (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Icons**: Google Material Icons
- **State Management**: React Context API
- **Form Handling**: React Hook Form
- **Animation**: Framer Motion

## 📦 Prerequisites

- Node.js 18 or later
- npm or yarn
- Git

## 🚀 Getting Started

1. **Clone the repository**
   ```bash
   git clone https://github.com/your-username/pawin-frontend.git
   cd pawin-frontend
   ```

2. **Install dependencies**
   ```bash
   npm install
   # or
   yarn install
   ```

3. **Set up environment variables**
   Create a `.env.local` file in the root directory:
   ```env
   NEXT_PUBLIC_API_URL=http://localhost:8080/api
   ```

4. **Run the development server**
   ```bash
   npm run dev
   # or
   yarn dev
   ```

5. Open [http://localhost:3000](http://localhost:3000) in your browser to see the result.

## 🏗 Project Structure

```
pawin-frontend/
├── public/            # Static files
├── src/
│   ├── app/           # App router pages
│   │   ├── api/       # API routes
│   │   └── ...
│   ├── components/    # Reusable components
│   ├── styles/        # Global styles
│   └── utils/         # Utility functions
├── .eslintrc.json    # ESLint configuration
├── .gitignore        # Git ignore file
├── next.config.js    # Next.js configuration
├── package.json      # Project dependencies
└── tsconfig.json    # TypeScript configuration
```

## 🧪 Testing

Run the test suite:

```bash
npm test
# or
yarn test
```

## 🛠 Build

To create a production build:

```bash
npm run build
# or
yarn build
```

## 🚀 Deployment

### Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

### Docker

Build the Docker image:

```bash
docker build -t pawin-frontend .
```

Run the container:

```bash
docker run -p 3000:3000 pawin-frontend
```

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 📧 Contact

For any inquiries, please contact us at [contact@pawin.org](mailto:contact@pawin.org)
