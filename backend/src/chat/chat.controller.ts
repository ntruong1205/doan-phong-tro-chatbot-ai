import { Body, Controller, Get, Param, ParseUUIDPipe, Post } from '@nestjs/common';
import { IsOptional, IsString, IsUUID, Length, Matches } from 'class-validator';
import { CurrentUser } from '../auth/current-user.decorator';
import { Roles } from '../auth/roles.decorator';
import { Role, type AuthenticatedUser } from '../auth/role';
import { ChatService } from './chat.service';

class MessageDto {
  @IsOptional()
  @IsUUID()
  conversationId?: string;

  @IsString()
  @Matches(/\S/)
  @Length(1, 1000)
  message!: string;
}

@Controller('chat')
@Roles(Role.Student)
export class ChatController {
  constructor(private readonly chat: ChatService) {}

  @Post('messages')
  send(@CurrentUser() user: AuthenticatedUser, @Body() body: MessageDto) {
    return this.chat.send(user.id, body.message.trim(), body.conversationId);
  }

  @Get('conversations')
  conversations(@CurrentUser() user: AuthenticatedUser) {
    return this.chat.conversations(user.id);
  }

  @Get('conversations/:id/messages')
  history(@CurrentUser() user: AuthenticatedUser, @Param('id', ParseUUIDPipe) id: string) {
    return this.chat.history(user.id, id);
  }
}
