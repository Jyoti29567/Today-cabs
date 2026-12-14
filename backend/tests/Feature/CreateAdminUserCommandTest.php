<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class CreateAdminUserCommandTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_can_create_an_account_with_a_hidden_confirmed_password(): void
    {
        $this->artisan('admin:create', ['email' => 'jyotim9984@gmail.com'])
            ->expectsConfirmation('Create an administrator account for jyotim9984@gmail.com?', 'yes')
            ->expectsQuestion('Admin name', 'Jyoti Admin')
            ->expectsQuestion('Password (minimum 12 characters)', 'safe-test-password-2026')
            ->expectsQuestion('Confirm password', 'safe-test-password-2026')
            ->expectsOutputToContain('Admin account created. The password was not displayed.')
            ->assertExitCode(0);

        $user = User::where('email', 'jyotim9984@gmail.com')->firstOrFail();
        $this->assertTrue($user->is_admin);
        $this->assertTrue(password_verify('safe-test-password-2026', $user->password));
    }

    public function test_command_promotes_an_existing_account_only_after_confirmation(): void
    {
        $user = User::factory()->create([
            'email' => 'existing@example.test',
            'is_admin' => false,
        ]);

        $this->artisan('admin:create', ['email' => 'existing@example.test'])
            ->expectsConfirmation('Promote the existing account existing@example.test to admin and replace its password?', 'no')
            ->expectsOutputToContain('No account was changed.')
            ->assertExitCode(0);

        $this->assertDatabaseHas('users', ['id' => $user->id, 'is_admin' => false]);
    }
}
