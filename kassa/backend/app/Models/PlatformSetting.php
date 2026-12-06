<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

/** Paramètre plateforme clé/valeur. Accès via App\Domain\Platform\PlatformSettings uniquement. */
class PlatformSetting extends Model
{
    protected $primaryKey = 'key';

    public $incrementing = false;

    protected $keyType = 'string';

    protected $guarded = [];

    protected function casts(): array
    {
        return ['value' => 'array'];
    }
}
