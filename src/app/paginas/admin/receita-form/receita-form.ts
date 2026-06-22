import { Component, inject } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { ReceitaServices } from '../../../core/services/receita-services';

@Component({
  selector: 'app-receita-form',
  imports: [ReactiveFormsModule],
  templateUrl: './receita-form.html',
  styleUrl: './receita-form.css',
})
export class ReceitaForm {

  private receitaService = inject(ReceitaServices)
  selectedFile: File | null = null
   
    receitaForm = new FormGroup ({
    titulo: new FormControl (),
    descricao: new FormControl (),
    categoria: new FormControl (),
    tempo_leitura: new FormControl (),
    data_publicacao: new FormControl (),
  })

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.selectedFile = input.files?.[0] ?? null
  }

  onSubmit(): void {
    const formData = new FormData();
    const values = this.receitaForm.value;

    Object.entries(values).forEach(([key, value]) => {
      formData.append(key, String(value))
    })

    if(this.selectedFile){
      formData.append("imagem", this.selectedFile)
    }

    this.receitaService.create(formData).subscribe({
      next: () => {
        alert("Criado com sucesso!")
      },
      error: () => {
        alert("Foi não")
      }
    })
  }
}
