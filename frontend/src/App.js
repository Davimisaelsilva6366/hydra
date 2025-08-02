import React, { useState, useEffect } from 'react';
import './App.css';
import { Button } from './components/ui/button';
import { Input } from './components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './components/ui/card';
import { Badge } from './components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './components/ui/tabs';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from './components/ui/dialog';
import { Progress } from './components/ui/progress';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './components/ui/select';
import { Textarea } from './components/ui/textarea';
import { Label } from './components/ui/label';
import { Calendar, CalendarIcon } from 'lucide-react';
import { Search, Filter, Star, Users, Clock, Globe, Target, Award, BookOpen, TrendingUp, Zap, Download, ChevronLeft, ChevronRight } from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL || 'http://localhost:8001';

// LED Colors for effects
const LED_COLORS = ['#FF0000', '#0000FF', '#800080', '#FFC0CB', '#00FF00', '#FFD700', '#FFFFFF'];

// Multilingual support
const translations = {
  en: {
    title: 'EduPlatform - Free Learning for Everyone',
    subtitle: 'Discover 5000+ Free Courses',
    searchPlaceholder: 'Search courses...',
    allCategories: 'All Categories',
    allDifficulties: 'All Difficulties',
    easy: 'Easy',
    difficult: 'Difficult',
    hard: 'Hard',
    hyper: 'Hyper',
    courses: 'Courses',
    goals: 'Goals',
    certificates: 'Certificates',
    students: 'Students',
    totalCourses: 'Total Courses',
    categories: 'Categories',
    languages: 'Languages',
    instructor: 'Instructor',
    duration: 'Duration',
    rating: 'Rating',
    studentsEnrolled: 'Students Enrolled',
    startLearning: 'Start Learning',
    createGoal: 'Create Goal',
    myGoals: 'My Goals',
    myCertificates: 'My Certificates',
    generateCertificate: 'Generate Certificate',
    downloadCertificate: 'Download Certificate',
    goalTitle: 'Goal Title',
    goalDescription: 'Goal Description',
    targetCourses: 'Target Courses',
    targetDate: 'Target Date',
    createNewGoal: 'Create New Goal',
    studentName: 'Student Name'
  },
  pt: {
    title: 'EduPlatform - Aprendizado Gratuito para Todos',
    subtitle: 'Descubra 5000+ Cursos Gratuitos',
    searchPlaceholder: 'Buscar cursos...',
    allCategories: 'Todas as Categorias',
    allDifficulties: 'Todas as Dificuldades',
    easy: 'Fácil',
    difficult: 'Difícil',
    hard: 'Difícil',
    hyper: 'Extremo',
    courses: 'Cursos',
    goals: 'Metas',
    certificates: 'Certificados',
    students: 'Estudantes',
    totalCourses: 'Total de Cursos',
    categories: 'Categorias',
    languages: 'Idiomas',
    instructor: 'Instrutor',
    duration: 'Duração',
    rating: 'Avaliação',
    studentsEnrolled: 'Estudantes Matriculados',
    startLearning: 'Começar Aprender',
    createGoal: 'Criar Meta',
    myGoals: 'Minhas Metas',
    myCertificates: 'Meus Certificados',
    generateCertificate: 'Gerar Certificado',
    downloadCertificate: 'Baixar Certificado',
    goalTitle: 'Título da Meta',
    goalDescription: 'Descrição da Meta',
    targetCourses: 'Cursos Alvo',
    targetDate: 'Data Alvo',
    createNewGoal: 'Criar Nova Meta',
    studentName: 'Nome do Estudante'
  },
  es: {
    title: 'EduPlatform - Aprendizaje Gratuito para Todos',
    subtitle: 'Descubre 5000+ Cursos Gratuitos',
    searchPlaceholder: 'Buscar cursos...',
    allCategories: 'Todas las Categorías',
    allDifficulties: 'Todas las Dificultades',
    easy: 'Fácil',
    difficult: 'Difícil',
    hard: 'Difícil',
    hyper: 'Extremo',
    courses: 'Cursos',
    goals: 'Metas',
    certificates: 'Certificados',
    students: 'Estudiantes',
    totalCourses: 'Total de Cursos',
    categories: 'Categorías',
    languages: 'Idiomas',
    instructor: 'Instructor',
    duration: 'Duración',
    rating: 'Calificación',
    studentsEnrolled: 'Estudiantes Inscritos',
    startLearning: 'Comenzar Aprendizaje',
    createGoal: 'Crear Meta',
    myGoals: 'Mis Metas',
    myCertificates: 'Mis Certificados',
    generateCertificate: 'Generar Certificado',
    downloadCertificate: 'Descargar Certificado',
    goalTitle: 'Título de la Meta',
    goalDescription: 'Descripción de la Meta',
    targetCourses: 'Cursos Objetivo',
    targetDate: 'Fecha Objetivo',
    createNewGoal: 'Crear Nueva Meta',
    studentName: 'Nombre del Estudiante'
  }
};

// LED Effect Component
const LEDEffect = () => {
  const [currentColor, setCurrentColor] = useState(0);
  
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentColor((prev) => (prev + 1) % LED_COLORS.length);
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="led-container">
      {LED_COLORS.map((color, index) => (
        <div 
          key={index}
          className={`led-dot ${index === currentColor ? 'active' : ''}`}
          style={{ '--led-color': color }}
        />
      ))}
    </div>
  );
};

// Stats Counter Component
const StatsCounter = ({ value, label }) => {
  const [count, setCount] = useState(0);
  
  useEffect(() => {
    if (!value) return;
    
    const target = parseInt(value.toString().replace(/[^0-9]/g, '')) || 0;
    const increment = target / 100;
    const timer = setInterval(() => {
      setCount(prev => {
        if (prev < target) {
          return Math.min(prev + increment, target);
        }
        clearInterval(timer);
        return target;
      });
    }, 20);
    
    return () => clearInterval(timer);
  }, [value]);

  return (
    <div className="stats-item">
      <div className="stats-number">{Math.floor(count).toLocaleString()}+</div>
      <div className="stats-label">{label}</div>
    </div>
  );
};

// Course Card Component
const CourseCard = ({ course, language, onEnroll, t }) => {
  const getDifficultyColor = (difficulty) => {
    switch(difficulty) {
      case 'easy': return 'bg-green-500';
      case 'difficult': return 'bg-yellow-500';
      case 'hard': return 'bg-orange-500';
      case 'hyper': return 'bg-red-500';
      default: return 'bg-gray-500';
    }
  };

  return (
    <Card className="course-card hover:shadow-2xl transition-all duration-300 transform hover:scale-105">
      <div className="course-image-container">
        <img 
          src={course.image_url} 
          alt={course.title[language] || course.title.en}
          className="course-image"
        />
        <div className="course-overlay">
          <Badge className={`difficulty-badge ${getDifficultyColor(course.difficulty)}`}>
            {t[course.difficulty]}
          </Badge>
        </div>
      </div>
      <CardHeader className="pb-2">
        <CardTitle className="course-title">
          {course.title[language] || course.title.en}
        </CardTitle>
        <CardDescription className="course-description">
          {course.description[language] || course.description.en}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="course-meta">
          <div className="meta-item">
            <Clock className="meta-icon" />
            <span>{course.duration}</span>
          </div>
          <div className="meta-item">
            <Star className="meta-icon text-yellow-500" />
            <span>{course.rating}</span>
          </div>
          <div className="meta-item">
            <Users className="meta-icon" />
            <span>{course.students_count.toLocaleString()}</span>
          </div>
        </div>
        <div className="course-instructor">
          <span className="instructor-label">{t.instructor}:</span>
          <span className="instructor-name">{course.instructor}</span>
        </div>
        <Button 
          className="enroll-button w-full mt-4" 
          onClick={() => onEnroll(course)}
        >
          <BookOpen className="mr-2 h-4 w-4" />
          {t.startLearning}
        </Button>
      </CardContent>
    </Card>
  );
};

function App() {
  // State management
  const [currentLanguage, setCurrentLanguage] = useState('en');
  const [courses, setCourses] = useState([]);
  const [filteredCourses, setFilteredCourses] = useState([]);
  const [categories, setCategories] = useState([]);
  const [stats, setStats] = useState({});
  const [goals, setGoals] = useState([]);
  const [certificates, setCertificates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  
  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedDifficulty, setSelectedDifficulty] = useState('all');
  const [sortBy, setSortBy] = useState('rating');
  
  // Dialogs
  const [showGoalDialog, setShowGoalDialog] = useState(false);
  const [showCertDialog, setShowCertDialog] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState(null);
  
  // Form states
  const [goalForm, setGoalForm] = useState({
    title: { en: '', pt: '', es: '' },
    description: { en: '', pt: '', es: '' },
    target_courses: 10,
    target_date: ''
  });
  const [certForm, setCertForm] = useState({ student_name: '' });

  const t = translations[currentLanguage];

  // Fetch data functions
  const fetchCourses = async (page = 1) => {
    try {
      setLoading(true);
      const params = new URLSearchParams({
        skip: (page - 1) * 12,
        limit: 12,
        sort_by: sortBy
      });
      
      if (selectedCategory && selectedCategory !== 'all') params.append('category', selectedCategory);
      if (selectedDifficulty && selectedDifficulty !== 'all') params.append('difficulty', selectedDifficulty);
      if (searchTerm) params.append('search', searchTerm);
      
      const response = await fetch(`${BACKEND_URL}/api/courses?${params}`);
      const data = await response.json();
      
      setCourses(data.courses);
      setTotalPages(Math.ceil(data.total / 12));
    } catch (error) {
      console.error('Error fetching courses:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const response = await fetch(`${BACKEND_URL}/api/categories`);
      const data = await response.json();
      setCategories(data.categories);
    } catch (error) {
      console.error('Error fetching categories:', error);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await fetch(`${BACKEND_URL}/api/stats`);
      const data = await response.json();
      setStats(data);
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const fetchGoals = async () => {
    try {
      const response = await fetch(`${BACKEND_URL}/api/goals`);
      const data = await response.json();
      setGoals(data.goals);
    } catch (error) {
      console.error('Error fetching goals:', error);
    }
  };

  const fetchCertificates = async () => {
    try {
      const response = await fetch(`${BACKEND_URL}/api/certificates`);
      const data = await response.json();
      setCertificates(data.certificates);
    } catch (error) {
      console.error('Error fetching certificates:', error);
    }
  };

  // Event handlers
  const handleEnrollCourse = (course) => {
    setSelectedCourse(course);
    setShowCertDialog(true);
  };

  const handleCreateGoal = async () => {
    try {
      const response = await fetch(`${BACKEND_URL}/api/goals`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(goalForm)
      });
      
      if (response.ok) {
        setShowGoalDialog(false);
        setGoalForm({
          title: { en: '', pt: '', es: '' },
          description: { en: '', pt: '', es: '' },
          target_courses: 10,
          target_date: ''
        });
        fetchGoals();
      }
    } catch (error) {
      console.error('Error creating goal:', error);
    }
  };

  const handleGenerateCertificate = async () => {
    if (!selectedCourse || !certForm.student_name) return;
    
    try {
      const response = await fetch(`${BACKEND_URL}/api/certificates/generate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          course_id: selectedCourse.id,
          student_name: certForm.student_name,
          course_title: selectedCourse.title[currentLanguage] || selectedCourse.title.en,
          instructor_name: selectedCourse.instructor
        })
      });
      
      const data = await response.json();
      if (response.ok) {
        // Download certificate immediately
        const downloadUrl = `${BACKEND_URL}/api/certificates/${data.certificate_id}/download`;
        const link = document.createElement('a');
        link.href = downloadUrl;
        link.download = `certificate_${data.certificate_id}.pdf`;
        link.click();
        
        setShowCertDialog(false);
        setCertForm({ student_name: '' });
        fetchCertificates();
      }
    } catch (error) {
      console.error('Error generating certificate:', error);
    }
  };

  // Effects
  useEffect(() => {
    fetchCourses(currentPage);
  }, [currentPage, selectedCategory, selectedDifficulty, searchTerm, sortBy]);

  useEffect(() => {
    fetchCategories();
    fetchStats();
    fetchGoals();
    fetchCertificates();
  }, []);

  return (
    <div className="App">
      {/* LED Effects Background */}
      <div className="led-background">
        <LEDEffect />
      </div>

      {/* Header */}
      <header className="header">
        <div className="container mx-auto px-4">
          <div className="header-content">
            <div className="logo-section">
              <h1 className="main-title">{t.title}</h1>
              <p className="subtitle">{t.subtitle}</p>
            </div>
            
            <div className="header-controls">
              <Select value={currentLanguage} onValueChange={setCurrentLanguage}>
                <SelectTrigger className="language-selector">
                  <Globe className="mr-2 h-4 w-4" />
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="en">English</SelectItem>
                  <SelectItem value="pt">Português</SelectItem>
                  <SelectItem value="es">Español</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>
      </header>

      {/* Stats Section */}
      <section className="stats-section">
        <div className="container mx-auto px-4">
          <div className="stats-grid">
            <StatsCounter value={stats.total_courses || 0} label={t.totalCourses} />
            <StatsCounter value={stats.total_students || 0} label={t.students} />
            <StatsCounter value={stats.categories || 0} label={t.categories} />
            <StatsCounter value={stats.languages || 0} label={t.languages} />
          </div>
        </div>
      </section>

      {/* Main Content */}
      <main className="main-content">
        <div className="container mx-auto px-4">
          <Tabs defaultValue="courses" className="tabs-container">
            <TabsList className="tabs-list">
              <TabsTrigger value="courses" className="tab-trigger">
                <BookOpen className="mr-2 h-4 w-4" />
                {t.courses}
              </TabsTrigger>
              <TabsTrigger value="goals" className="tab-trigger">
                <Target className="mr-2 h-4 w-4" />
                {t.goals}
              </TabsTrigger>
              <TabsTrigger value="certificates" className="tab-trigger">
                <Award className="mr-2 h-4 w-4" />
                {t.certificates}
              </TabsTrigger>
            </TabsList>

            {/* Courses Tab */}
            <TabsContent value="courses" className="tab-content">
              {/* Filters */}
              <div className="filters-section">
                <div className="search-container">
                  <Search className="search-icon" />
                  <Input
                    placeholder={t.searchPlaceholder}
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="search-input"
                  />
                </div>
                
                <div className="filter-controls">
                  <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                    <SelectTrigger className="filter-select">
                      <SelectValue placeholder={t.allCategories} />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">{t.allCategories}</SelectItem>
                      {categories.map(category => (
                        <SelectItem key={category} value={category}>{category}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  
                  <Select value={selectedDifficulty} onValueChange={setSelectedDifficulty}>
                    <SelectTrigger className="filter-select">
                      <SelectValue placeholder={t.allDifficulties} />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">{t.allDifficulties}</SelectItem>
                      <SelectItem value="easy">{t.easy}</SelectItem>
                      <SelectItem value="difficult">{t.difficult}</SelectItem>
                      <SelectItem value="hard">{t.hard}</SelectItem>
                      <SelectItem value="hyper">{t.hyper}</SelectItem>
                    </SelectContent>
                  </Select>
                  
                  <Select value={sortBy} onValueChange={setSortBy}>
                    <SelectTrigger className="filter-select">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="rating">{t.rating}</SelectItem>
                      <SelectItem value="students_count">{t.students}</SelectItem>
                      <SelectItem value="title">Title</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Courses Grid */}
              {loading ? (
                <div className="loading-container">
                  <div className="loading-spinner" />
                  <p>Loading courses...</p>
                </div>
              ) : courses && courses.length > 0 ? (
                <>
                  <div className="courses-grid">
                    {courses.map(course => (
                      <CourseCard
                        key={course.id}
                        course={course}
                        language={currentLanguage}
                        onEnroll={handleEnrollCourse}
                        t={t}
                      />
                    ))}
                  </div>
                  
                  {/* Pagination */}
                  <div className="pagination">
                    <Button
                      variant="outline"
                      onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                      disabled={currentPage === 1}
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </Button>
                    <span className="page-info">
                      Page {currentPage} of {totalPages}
                    </span>
                    <Button
                      variant="outline"
                      onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                      disabled={currentPage === totalPages}
                    >
                      <ChevronRight className="h-4 w-4" />
                    </Button>
                  </div>
                </>
              ) : (
                <div className="loading-container">
                  <p>No courses found. Try different filters.</p>
                </div>
              )}
            </TabsContent>

            {/* Goals Tab */}
            <TabsContent value="goals" className="tab-content">
              <div className="goals-header">
                <h2 className="section-title">{t.myGoals}</h2>
                <Dialog open={showGoalDialog} onOpenChange={setShowGoalDialog}>
                  <DialogTrigger asChild>
                    <Button className="create-goal-btn">
                      <Target className="mr-2 h-4 w-4" />
                      {t.createNewGoal}
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="goal-dialog">
                    <DialogHeader>
                      <DialogTitle>{t.createNewGoal}</DialogTitle>
                    </DialogHeader>
                    <div className="goal-form">
                      <div className="form-group">
                        <Label>{t.goalTitle}</Label>
                        <Input
                          value={goalForm.title[currentLanguage]}
                          onChange={(e) => setGoalForm(prev => ({
                            ...prev,
                            title: { ...prev.title, [currentLanguage]: e.target.value }
                          }))}
                        />
                      </div>
                      <div className="form-group">
                        <Label>{t.goalDescription}</Label>
                        <Textarea
                          value={goalForm.description[currentLanguage]}
                          onChange={(e) => setGoalForm(prev => ({
                            ...prev,
                            description: { ...prev.description, [currentLanguage]: e.target.value }
                          }))}
                        />
                      </div>
                      <div className="form-group">
                        <Label>{t.targetCourses}</Label>
                        <Input
                          type="number"
                          value={goalForm.target_courses}
                          onChange={(e) => setGoalForm(prev => ({
                            ...prev,
                            target_courses: parseInt(e.target.value)
                          }))}
                        />
                      </div>
                      <div className="form-group">
                        <Label>{t.targetDate}</Label>
                        <Input
                          type="date"
                          value={goalForm.target_date}
                          onChange={(e) => setGoalForm(prev => ({
                            ...prev,
                            target_date: e.target.value
                          }))}
                        />
                      </div>
                      <Button onClick={handleCreateGoal} className="w-full">
                        {t.createGoal}
                      </Button>
                    </div>
                  </DialogContent>
                </Dialog>
              </div>
              
              <div className="goals-grid">
                {goals.map(goal => (
                  <Card key={goal.id} className="goal-card">
                    <CardHeader>
                      <CardTitle>{goal.title[currentLanguage] || goal.title.en}</CardTitle>
                      <CardDescription>{goal.description[currentLanguage] || goal.description.en}</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="goal-progress">
                        <div className="progress-info">
                          <span>{goal.completed_courses} / {goal.target_courses} courses</span>
                          <span>{Math.round((goal.completed_courses / goal.target_courses) * 100)}%</span>
                        </div>
                        <Progress value={(goal.completed_courses / goal.target_courses) * 100} />
                      </div>
                      <div className="goal-date">
                        Target: {new Date(goal.target_date).toLocaleDateString()}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </TabsContent>

            {/* Certificates Tab */}
            <TabsContent value="certificates" className="tab-content">
              <div className="certificates-header">
                <h2 className="section-title">{t.myCertificates}</h2>
              </div>
              
              <div className="certificates-grid">
                {certificates.map(cert => (
                  <Card key={cert.id} className="certificate-card">
                    <CardHeader>
                      <CardTitle>{cert.course_title}</CardTitle>
                      <CardDescription>
                        Completed on {new Date(cert.completion_date).toLocaleDateString()}
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="cert-info">
                        <p><strong>Student:</strong> {cert.student_name}</p>
                        <p><strong>Instructor:</strong> {cert.instructor_name}</p>
                      </div>
                      <Button 
                        className="download-cert-btn w-full mt-4"
                        onClick={() => {
                          const link = document.createElement('a');
                          link.href = `${BACKEND_URL}/api/certificates/${cert.id}/download`;
                          link.download = `certificate_${cert.id}.pdf`;
                          link.click();
                        }}
                      >
                        <Download className="mr-2 h-4 w-4" />
                        {t.downloadCertificate}
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </main>

      {/* Certificate Generation Dialog */}
      <Dialog open={showCertDialog} onOpenChange={setShowCertDialog}>
        <DialogContent className="cert-dialog">
          <DialogHeader>
            <DialogTitle>{t.generateCertificate}</DialogTitle>
            <DialogDescription>
              Generate a certificate for: {selectedCourse?.title[currentLanguage] || selectedCourse?.title.en}
            </DialogDescription>
          </DialogHeader>
          <div className="cert-form">
            <div className="form-group">
              <Label>{t.studentName}</Label>
              <Input
                value={certForm.student_name}
                onChange={(e) => setCertForm(prev => ({ ...prev, student_name: e.target.value }))}
                placeholder="Enter your full name"
              />
            </div>
            <Button 
              onClick={handleGenerateCertificate}
              className="w-full"
              disabled={!certForm.student_name}
            >
              <Award className="mr-2 h-4 w-4" />
              {t.generateCertificate}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Footer */}
      <footer className="footer">
        <div className="container mx-auto px-4">
          <div className="footer-content">
            <p>&copy; 2025 EduPlatform. Free learning for everyone. 🚀</p>
            <div className="footer-stats">
              <span>5000+ Courses</span>
              <span>Multiple Languages</span>
              <span>Free Certificates</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;