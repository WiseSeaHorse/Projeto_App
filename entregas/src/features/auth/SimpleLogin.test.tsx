import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

afterEach(cleanup);
import SimpleLogin from './SimpleLogin';

describe('SimpleLogin', () => {
  it('aceita nome e senha padrão', () => {
    const onLogin = vi.fn();
    render(<SimpleLogin onLogin={onLogin} />);

    fireEvent.change(screen.getByLabelText('Nome'), { target: { value: 'Thaty' } });
    fireEvent.change(screen.getByLabelText('Senha'), { target: { value: 'Teste123' } });
    fireEvent.click(screen.getByRole('button', { name: 'Entrar' }));

    expect(onLogin).toHaveBeenCalledWith('Thaty');
  });

  it('rejeita senha diferente', () => {
    render(<SimpleLogin onLogin={vi.fn()} />);

    fireEvent.change(screen.getByLabelText('Nome'), { target: { value: 'Thaty' } });
    fireEvent.change(screen.getByLabelText('Senha'), { target: { value: 'outra' } });
    fireEvent.click(screen.getByRole('button', { name: 'Entrar' }));

    expect(screen.getByRole('alert').textContent).toContain('Senha inválida');
  });
});
