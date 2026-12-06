// First-boot configuration of every delivered server (docs/RDPFLEX_SPEC.md
// §7): strong unique administrator password, Remote Desktop on, port 3389
// open in the Windows firewall, outbound port 25 blocked (anti-spam), computer
// name = RDP name, then a restart. Passed as user data to the providers that
// run cloudbase-init (format "#ps1_sysnative").
//
// The password only contains characters that are safe inside single quotes
// (src/lib/rdp-password.ts); the hostname is [A-Z0-9-] (src/domain/provisioning.ts).

export function firstBootScript(input: { username: string; password: string | null; hostname: string }): string {
  if ((input.password !== null && /'/.test(input.password)) || !/^[A-Za-z0-9-]{1,15}$/.test(input.hostname) || !/^[A-Za-z0-9_-]{1,20}$/.test(input.username)) {
    throw new Error("Unsafe first-boot parameters");
  }
  return [
    "#ps1_sysnative",
    "$ErrorActionPreference = 'Continue'",
    "# RDPFlex first boot",
    ...(input.password === null
      ? ["# Administrator password set by the provider"]
      : [
          `$user = '${input.username}'`,
          `$password = ConvertTo-SecureString '${input.password}' -AsPlainText -Force`,
          "if (Get-LocalUser -Name $user -ErrorAction SilentlyContinue) { Set-LocalUser -Name $user -Password $password -PasswordNeverExpires $true }",
          "else { New-LocalUser -Name $user -Password $password -PasswordNeverExpires; Add-LocalGroupMember -Group 'Administrators' -Member $user }",
        ]),
    "# Remote Desktop with network level authentication",
    "Set-ItemProperty -Path 'HKLM:\\System\\CurrentControlSet\\Control\\Terminal Server' -Name 'fDenyTSConnections' -Value 0",
    "Set-ItemProperty -Path 'HKLM:\\System\\CurrentControlSet\\Control\\Terminal Server\\WinStations\\RDP-Tcp' -Name 'UserAuthentication' -Value 1",
    "Get-NetFirewallRule -Name 'RemoteDesktop-UserMode-In-TCP' -ErrorAction SilentlyContinue | Enable-NetFirewallRule",
    "New-NetFirewallRule -Name 'RDPFlex-RDP-In' -DisplayName 'RDPFlex Remote Desktop' -Direction Inbound -Protocol TCP -LocalPort 3389 -Action Allow -ErrorAction SilentlyContinue",
    "# Anti-spam: no outbound SMTP",
    "New-NetFirewallRule -Name 'RDPFlex-SMTP-Out' -DisplayName 'RDPFlex block SMTP' -Direction Outbound -Protocol TCP -RemotePort 25 -Action Block -ErrorAction SilentlyContinue",
    "# Computer name, then restart",
    `if ($env:COMPUTERNAME -ne '${input.hostname}') { Rename-Computer -NewName '${input.hostname}' -Force -Restart }`,
    "",
  ].join("\r\n");
}
