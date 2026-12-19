import {
  Award,
  BookOpen,
  Bus,
  Coffee,
  Crown,
  Film,
  Flame,
  FlaskConical,
  Gamepad2,
  Home,
  Laptop,
  Layers,
  PiggyBank,
  Repeat,
  Shield,
  ShieldAlert,
  ShoppingBag,
  Smartphone,
  Sparkles,
  Star,
  Utensils,
} from 'lucide-react';

export function CategoryGlyph({
  icon,
  className = 'w-5 h-5',
}: {
  icon: string;
  className?: string;
}) {
  switch (icon) {
    case 'utensils':
      return <Utensils className={className} />;
    case 'coffee':
      return <Coffee className={className} />;
    case 'bus':
      return <Bus className={className} />;
    case 'book-open':
      return <BookOpen className={className} />;
    case 'laptop':
      return <Laptop className={className} />;
    case 'flask':
      return <FlaskConical className={className} />;
    case 'home':
      return <Home className={className} />;
    case 'shopping-bag':
      return <ShoppingBag className={className} />;
    case 'gamepad':
      return <Gamepad2 className={className} />;
    case 'film':
      return <Film className={className} />;
    case 'smartphone':
      return <Smartphone className={className} />;
    case 'repeat':
      return <Repeat className={className} />;
    case 'sparkles':
      return <Sparkles className={className} />;
    case 'shield-alert':
      return <ShieldAlert className={className} />;
    case 'piggy-bank':
      return <PiggyBank className={className} />;
    case 'crown':
      return <Crown className={className} />;
    case 'star':
      return <Star className={className} />;
    case 'flame':
      return <Flame className={className} />;
    case 'award':
      return <Award className={className} />;
    case 'shield':
      return <Shield className={className} />;
    default:
      return <Layers className={className} />;
  }
}

export const CATEGORY_ICON_CHOICES = [
  {id: 'utensils', label: 'Food'},
  {id: 'coffee', label: 'Coffee'},
  {id: 'bus', label: 'Travel'},
  {id: 'book-open', label: 'Books'},
  {id: 'laptop', label: 'Tech'},
  {id: 'flask', label: 'Lab'},
  {id: 'home', label: 'Home'},
  {id: 'shopping-bag', label: 'Shop'},
  {id: 'gamepad', label: 'Fun'},
  {id: 'film', label: 'Movies'},
  {id: 'smartphone', label: 'Phone'},
  {id: 'piggy-bank', label: 'Save'},
];
