<?php

namespace Database\Factories;

use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

/**
 * @extends Factory<User>
 */
class UserFactory extends Factory
{
    /**
     * The current password being used by the factory.
     */
    protected static ?string $password;

    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'name' => fake()->name(),
            'email' => fake()->unique()->safeEmail(),
            'email_verified_at' => now(),
            'password' => static::$password ??= Hash::make('password'),
            'remember_token' => Str::random(10),
            // Colonnes facultatives renseignées explicitement : Model::shouldBeStrict() refuse les attributs absents.
            'two_factor_secret' => null,
            'two_factor_recovery_codes' => null,
            'two_factor_confirmed_at' => null,
            'notification_preferences' => null,
        ];
    }

    /**
     * Indicate that the model's email address should be unverified.
     */
    /** Membre du personnel Kassa (is_staff n'est jamais assignable en masse hors factory/commande). */
    public function staff(?string $adminRoleId = null): static
    {
        return $this->afterCreating(function ($user) use ($adminRoleId) {
            $user->forceFill(['is_staff' => true, 'admin_role_id' => $adminRoleId])->save();
        });
    }

    public function unverified(): static
    {
        return $this->state(fn (array $attributes) => [
            'email_verified_at' => null,
        ]);
    }
}
