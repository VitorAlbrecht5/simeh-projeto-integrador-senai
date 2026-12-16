
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { LucideEye, LucideEyeOff } from '@lucide/angular';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    FormsModule,
    LucideEye,
    LucideEyeOff
  ],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css',
})
export class LoginComponent {

  email = '';
  senha = '';
  mostrarSenha = false;

  entrar(): void {
   // Autenticação do usuário
  }

}
