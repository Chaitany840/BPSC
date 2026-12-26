import React from 'react';
import {
  Atom,
  BookOpen,
  BookOpenCheck,
  BrainCircuit,
  Calculator,
  Castle,
  Globe2,
  Landmark,
  Leaf,
  MapPinned,
  Newspaper,
  Scale,
  TrendingUp,
} from 'lucide-react';

interface SubjectIconProps {
  name: string;
  className?: string;
}

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  Landmark,
  Castle,
  Globe2,
  MapPinned,
  Scale,
  TrendingUp,
  Atom,
  Leaf,
  Newspaper,
  BookOpenCheck,
  Calculator,
  BrainCircuit,
};

export const SubjectIcon: React.FC<SubjectIconProps> = ({ name, className = 'w-5 h-5' }) => {
  const Icon = iconMap[name] ?? BookOpen;
  return <Icon className={className} />;
};
