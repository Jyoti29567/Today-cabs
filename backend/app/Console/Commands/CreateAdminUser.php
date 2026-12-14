<?php

namespace App\Console\Commands;

use App\Models\User;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Hash;

class CreateAdminUser extends Command
{
    protected $signature = 'admin:create {email : Email address for the new administrator}';

    protected $description = 'Create an administrator account using a hidden local password prompt';

    public function handle(): int
    {
        $email = strtolower(trim((string) $this->argument('email')));

        if (! filter_var($email, FILTER_VALIDATE_EMAIL)) {
            $this->error('Enter a valid email address.');

            return self::FAILURE;
        }

        $user = User::whereRaw('LOWER(email) = ?', [$email])->first();
        $confirmation = match (true) {
            $user?->is_admin => "Reset the password for the existing admin account {$email}?",
            $user !== null => "Promote the existing account {$email} to admin and replace its password?",
            default => "Create an administrator account for {$email}?",
        };

        if (! $this->confirm($confirmation, false)) {
            $this->info('No account was changed.');

            return self::SUCCESS;
        }

        $name = trim((string) $this->ask('Admin name', $user?->name ?: 'TodayCabs Admin'));
        if ($name === '' || strlen($name) > 100) {
            $this->error('Admin name must be between 1 and 100 characters.');

            return self::FAILURE;
        }

        $password = $this->secret('Password (minimum 12 characters)');
        $confirmation = $this->secret('Confirm password');

        if (! is_string($password) || strlen($password) < 12) {
            $this->error('Password must be at least 12 characters. No account was created.');

            return self::FAILURE;
        }

        if (! is_string($confirmation) || ! hash_equals($password, $confirmation)) {
            $this->error('Passwords did not match. No account was created.');

            return self::FAILURE;
        }

        $attributes = [
            'name' => $name,
            'email' => $email,
            'password' => Hash::make($password),
            'is_admin' => true,
        ];

        if ($user) {
            $user->update($attributes);
            $this->info('Admin account updated. The password was not displayed.');
        } else {
            User::create($attributes);
            $this->info('Admin account created. The password was not displayed.');
        }

        return self::SUCCESS;
    }
}
