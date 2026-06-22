import { Component, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../core/services/auth';

type AdminTab = 'dashboard' | 'recipes' | 'profile' | 'settings';

interface AdminUser {
  name: string;
  email: string;
}

interface AdminRecipe {
  id: string;
  name: string;
  category: string;
  prepTime: number;
  difficulty: 'Fácil' | 'Médio' | 'Difícil';
  image: string;
  description: string;
  ingredients: string[];
  views: number;
  likes: number;
  rating: string;
}

interface ToggleSetting {
  label: string;
  desc: string;
  on: boolean;
}

const INITIAL_RECIPES: AdminRecipe[] = [
  {
    id: '1',
    name: 'Bolo de Chocolate Fudge',
    category: 'Bolo',
    prepTime: 60,
    difficulty: 'Médio',
    image: 'https://images.unsplash.com/photo-1517427294546-5aa121f68e8a?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=900&q=80',
    description: 'Bolo intenso, cremoso e com cobertura brilhante de chocolate.',
    ingredients: ['farinha de trigo', 'cacau em pó', 'ovos', 'leite', 'chocolate meio amargo', 'creme de leite'],
    views: 181,
    likes: 15,
    rating: '4.8',
  },
  {
    id: '2',
    name: 'Spaghetti ao Molho Pomodoro',
    category: 'Massa',
    prepTime: 30,
    difficulty: 'Fácil',
    image: 'https://images.unsplash.com/photo-1516100882582-96c3a05fe590?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=900&q=80',
    description: 'Massa simples, fresca e aromática com tomate e manjericão.',
    ingredients: ['spaghetti', 'tomates pelados', 'alho', 'manjericão', 'azeite', 'parmesão'],
    views: 147,
    likes: 6,
    rating: '4.7',
  },
  {
    id: '3',
    name: 'Salada Mediterrânea Fresca',
    category: 'Salada',
    prepTime: 15,
    difficulty: 'Fácil',
    image: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=900&q=80',
    description: 'Salada leve com legumes frescos, queijo feta e toque cítrico.',
    ingredients: ['pepino', 'tomate', 'pimentão', 'queijo feta', 'azeitonas', 'limão'],
    views: 188,
    likes: 20,
    rating: '4.9',
  },
  {
    id: '4',
    name: 'Mousse de Maracujá',
    category: 'Sobremesa',
    prepTime: 20,
    difficulty: 'Fácil',
    image: 'https://images.unsplash.com/photo-1508737804141-4c3b688e2546?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=900&q=80',
    description: 'Sobremesa cremosa, rápida e com acidez equilibrada.',
    ingredients: ['maracujá', 'leite condensado', 'creme de leite', 'gelatina sem sabor'],
    views: 126,
    likes: 11,
    rating: '4.6',
  },
];

@Component({
  selector: 'app-admin',
  standalone: true,
  templateUrl: './admin.html',
  styleUrl: './admin.css',
})
export class AdminPanel {
  private readonly router = inject(Router);
  private readonly authService = inject(AuthService);

  protected readonly user: AdminUser = {
    name: 'asafesilva2003',
    email: 'asafesilva2003@gmail.com',
  };

  protected readonly tab = signal<AdminTab>('dashboard');
  protected readonly sidebarOpen = signal(true);
  protected readonly deleteId = signal<string | null>(null);
  protected readonly selectedRecipe = signal<AdminRecipe | null>(null);
  protected readonly searchTerm = signal('');
  protected readonly localRecipes = signal<AdminRecipe[]>(INITIAL_RECIPES);

  protected readonly navItems = [
    { id: 'dashboard' as AdminTab, icon: '▦', label: 'Dashboard' },
    { id: 'recipes' as AdminTab, icon: '📖', label: 'Minhas Receitas' },
    { id: 'profile' as AdminTab, icon: '♙', label: 'Perfil' },
    { id: 'settings' as AdminTab, icon: '⚙', label: 'Configurações' },
  ];

  protected readonly activity = [
    { icon: '♡', color: '#ef4444', text: 'Ana Clara curtiu sua receita', time: '2min atrás' },
    { icon: '◉', color: '#3b82f6', text: '12 pessoas viram seu Bolo de Chocolate', time: '15min atrás' },
    { icon: '☆', color: '#f59e0b', text: 'Você recebeu uma avaliação 5 estrelas', time: '1h atrás' },
    { icon: '♨', color: '#c8350a', text: 'Sua receita foi destaque hoje!', time: '3h atrás' },
    { icon: '♡', color: '#ef4444', text: 'Bruno Lima curtiu sua receita', time: '5h atrás' },
  ];

  protected readonly settingsSections: { section: string; items: ToggleSetting[] }[] = [
    {
      section: 'Notificações',
      items: [
        { label: 'Curtidas nas minhas receitas', desc: 'Receba quando alguém curtir', on: true },
        { label: 'Comentários', desc: 'Novos comentários nas receitas', on: true },
        { label: 'Novidades do site', desc: 'Newsletter e atualizações', on: false },
      ],
    },
    {
      section: 'Privacidade',
      items: [
        { label: 'Perfil público', desc: 'Outros usuários podem ver seu perfil', on: true },
        { label: 'Mostrar receitas', desc: 'Exibir suas receitas para todos', on: true },
        { label: 'Mostrar avaliação', desc: 'Exibir sua nota média no perfil', on: false },
      ],
    },
  ];

  protected readonly stats = computed(() => [
    { label: 'Receitas Publicadas', value: this.localRecipes().length, icon: '📖', color: '#c8350a', bg: '#fff7ed', trend: '+2 este mês' },
    { label: 'Visualizações', value: '1.2k', icon: '◉', color: '#3b82f6', bg: '#eff6ff', trend: '+18% esta semana' },
    { label: 'Curtidas Recebidas', value: 84, icon: '♡', color: '#ef4444', bg: '#fef2f2', trend: '+12 hoje' },
    { label: 'Avaliação Média', value: '4.8', icon: '☆', color: '#f59e0b', bg: '#fffbeb', trend: 'Excelente!' },
  ]);

  protected readonly filteredRecipes = computed(() => {
    const term = this.searchTerm().trim().toLowerCase();
    if (!term) return this.localRecipes();
    return this.localRecipes().filter((recipe) => {
      const content = `${recipe.name} ${recipe.category} ${recipe.difficulty} ${recipe.ingredients.join(' ')}`.toLowerCase();
      return content.includes(term);
    });
  });

  protected setTab(tab: AdminTab): void {
    this.tab.set(tab);
  }

  protected toggleSidebar(): void {
    this.sidebarOpen.update((value) => !value);
  }

  protected askDelete(id: string): void {
    this.deleteId.set(id);
  }

  protected cancelDelete(): void {
    this.deleteId.set(null);
  }

  protected confirmDelete(): void {
    const id = this.deleteId();
    if (!id) return;
    this.localRecipes.update((recipes) => recipes.filter((recipe) => recipe.id !== id));
    this.deleteId.set(null);
  }

  protected openRecipe(recipe: AdminRecipe): void {
    this.selectedRecipe.set(recipe);
  }

  protected closeRecipe(): void {
    this.selectedRecipe.set(null);
  }

  protected goHome(): void {
    this.router.navigateByUrl('/');
  }

  protected publishRecipe(): void {
    this.router.navigateByUrl('/admin/create');
  }

  protected logout(): void {
    this.authService.logout();
  }

  protected toggleSetting(item: ToggleSetting): void {
    item.on = !item.on;
  }

  protected difficultyClass(difficulty: AdminRecipe['difficulty']): string {
    return `difficulty-${difficulty.toLowerCase().replace('á', 'a').replace('é', 'e').replace('í', 'i')}`;
  }
}
