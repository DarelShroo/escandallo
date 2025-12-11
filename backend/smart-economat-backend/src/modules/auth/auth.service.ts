import { Injectable, UnauthorizedException } from '@nestjs/common';
import { UsuarioService } from '../usuario/service/usuario.service';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { CreateUsuarioDto } from '../usuario/dto/create-usuario.dto';

@Injectable()
export class AuthService {
    constructor(
        private usuarioService: UsuarioService,
        private jwtService: JwtService
    ) { }

    async validateUser(username: string, pass: string): Promise<any> {
        const user = await this.usuarioService.findByUsername(username);
        if (user && (await bcrypt.compare(pass, user.password))) {
            const { password, ...result } = user;
            return result;
        }
        return null;
    }

    async login(user: any) {
        const payload = { username: user.username, sub: user.id, rol: user.rol };
        return {
            access_token: this.jwtService.sign(payload),
        };
    }

    async register(userDto: CreateUsuarioDto) {
        return this.usuarioService.create(userDto);
    }
}
