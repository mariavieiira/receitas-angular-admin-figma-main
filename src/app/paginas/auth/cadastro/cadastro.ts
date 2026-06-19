import { CommonModule } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { AuthService } from '../../../core/services/auth';
import { Router, RouterLink } from '@angular/router';

@Component({
  selector: 'app-cadastro',
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './cadastro.html',
  styleUrl: './cadastro.css',
})
export class Cadastro {
  private authService = inject(AuthService);
  private router = inject(Router);

  estaCarregando = signal(false)

  cadastroForm = new FormGroup({
    email: new FormControl(''),
    password: new FormControl(''),
    name: new FormControl(''),
  });

  onSubmit() {
    const { email, password, name } = this.cadastroForm.getRawValue();
    
    this.estaCarregando.set(true)

    this.authService.cadastro(name!, email!, password!).subscribe({
      next: () => {
         alert('Cadastro efetuado com sucesso!')
         this.router.navigate(['/login'])
      },
      error: () => {
        this.estaCarregando.set(false)
          alert('Dados ínvalidos.')
      },
    });
  }
}
