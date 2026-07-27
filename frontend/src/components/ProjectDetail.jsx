import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Calendar, Tag } from 'lucide-react';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { Badge } from './ui/badge';
import BackToHomeButton from './common/BackToHomeButton';
import LoadingScreen from './common/LoadingScreen';
import NotFoundScreen from './common/NotFoundScreen';
import { getProject } from '../utils/api';
import { projects } from '../data/mock';
import { useResource } from '../hooks/use-resource';
import { scrollToSectionAfter } from '../lib/scroll';

const ProjectDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { resource: project, loading } = useResource({
    id,
    fetcher: getProject,
    fallbackItems: projects,
    resourceName: 'project'
  });

  if (loading) {
    return <LoadingScreen message="Loading project details..." className="pt-20" />;
  }

  if (!project) {
    return <NotFoundScreen message="Project not found" />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white pt-28 pb-16">
      <div className="max-w-4xl mx-auto px-6">
        {/* Back Button */}
        <BackToHomeButton
          variant="ghost"
          className="mb-8 text-[#1A237E] hover:text-[#FF6F00] hover:bg-[#FF6F00]/10"
        />

        {/* Project Image */}
        <div className="rounded-2xl overflow-hidden mb-8 shadow-2xl">
          <img
            src={project.image}
            alt={project.title}
            className="w-full h-96 object-cover"
          />
        </div>

        {/* Project Header */}
        <div className="mb-8">
          <div className="flex items-center gap-4 mb-4">
            <Badge className="bg-[#FF6F00] hover:bg-[#FF6F00]/90 text-white px-4 py-1">
              {project.category}
            </Badge>
            <div className="flex items-center gap-2 text-gray-600">
              <Calendar size={16} />
              <span>{project.year}</span>
            </div>
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-[#1A237E] mb-4">
            {project.title}
          </h1>
          <p className="text-xl text-gray-600 leading-relaxed">
            {project.description}
          </p>
        </div>

        {/* Detailed Content */}
        {project.detailedContent && (
          <Card className="p-8 mb-8 border-2 border-gray-100">
            <h2 className="text-2xl font-bold text-[#1A237E] mb-6">Project Overview</h2>
            <p className="text-gray-700 text-lg leading-relaxed whitespace-pre-line">
              {project.detailedContent}
            </p>
          </Card>
        )}

        {/* Technologies */}
        {project.technologies && project.technologies.length > 0 && (
          <Card className="p-8 border-2 border-gray-100">
            <h2 className="text-2xl font-bold text-[#1A237E] mb-6">Technologies Used</h2>
            <div className="flex flex-wrap gap-3">
              {project.technologies.map((tech, index) => (
                <Badge
                  key={index}
                  variant="outline"
                  className="px-4 py-2 text-base border-[#FF6F00] text-[#FF6F00] hover:bg-[#FF6F00]/10"
                >
                  <Tag size={16} className="mr-2" />
                  {tech}
                </Badge>
              ))}
            </div>
          </Card>
        )}

        {/* CTA */}
        <div className="mt-12 text-center">
          <p className="text-gray-600 mb-4">Have a similar project in mind?</p>
          <Button
            onClick={() => {
              navigate('/');
              scrollToSectionAfter('contact');
            }}
            className="bg-[#FF6F00] hover:bg-[#FF6F00]/90 text-white px-8 py-6 text-lg"
          >
            Discuss Your Project
          </Button>
        </div>
      </div>
    </div>
  );
};

export default ProjectDetail;
