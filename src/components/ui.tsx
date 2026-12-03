import * as Dialog from '@radix-ui/react-dialog';
import { X } from 'lucide-react';
import { type ButtonHTMLAttributes, type ReactNode } from 'react';
import { cva } from 'class-variance-authority';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
const buttonVariants=cva('button',{variants:{variant:{default:'primary',secondary:'secondary',ghost:'ghost',danger:'danger'}},defaultVariants:{variant:'default'}});
export function Button({className,variant,...props}:ButtonHTMLAttributes<HTMLButtonElement>&{variant?:'default'|'secondary'|'ghost'|'danger'}){return <button className={twMerge(clsx(buttonVariants({variant}),className))} {...props}/>;}
export function Modal({open,onOpenChange,title,description,children}:{open:boolean;onOpenChange:(v:boolean)=>void;title:string;description?:string;children:ReactNode}){return <Dialog.Root open={open} onOpenChange={onOpenChange}><Dialog.Portal><Dialog.Overlay className="overlay"/><Dialog.Content className="modal"><div className="section-head"><Dialog.Title>{title}</Dialog.Title><Dialog.Close asChild><Button variant="ghost" aria-label="Fechar"><X size={18}/></Button></Dialog.Close></div><Dialog.Description className={description?'muted':'sr-only'}>{description||title}</Dialog.Description>{children}</Dialog.Content></Dialog.Portal></Dialog.Root>;}
export function Logo(){return <span className="brand"><svg viewBox="0 0 32 36" width="26" height="30" aria-hidden="true"><path fill="currentColor" fillRule="evenodd" d="M6 2h20a2 2 0 0 1 2 2v30l-12-7-12 7V4a2 2 0 0 1 2-2Zm7 8v12l9-6Z"/></svg><span>clipmark<span className="brand-period">.</span></span></span>;}
