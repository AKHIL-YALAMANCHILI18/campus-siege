#define _POSIX_C_SOURCE 200809L
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <time.h>
#include <stdint.h>
#include <unistd.h>
#include <poll.h>
#include <termios.h>
#include <errno.h>

static uint64_t now_ms(void)
{
    struct timespec t;
    clock_gettime(CLOCK_MONOTONIC, &t);
    return (uint64_t)t.tv_sec * 1000 + t.tv_nsec / 1000000;
}

static void pause_ms(int ms)
{
    struct timespec t = { ms / 1000, (ms % 1000) * 1000000L };
    while (nanosleep(&t, &t) < 0 && errno == EINTR) {}
}

static struct termios original;
static int raw_active;

static void restore_input(void)
{
    if (raw_active)
        tcsetattr(STDIN_FILENO, TCSANOW, &original);
    raw_active = 0;
}

static void immediate_input(void)
{
    if (raw_active || tcgetattr(STDIN_FILENO, &original) != 0) return;
    struct termios mode = original;
    mode.c_lflag &= ~(ICANON | ECHO);
    mode.c_cc[VMIN] = 1;
    mode.c_cc[VTIME] = 0;
    raw_active = tcsetattr(STDIN_FILENO, TCSANOW, &mode) == 0;
}

static int key_ready(void)
{
    struct pollfd input = { STDIN_FILENO, POLLIN, 0 };
    return poll(&input, 1, 0) > 0;
}

static int read_key(void)
{
    immediate_input();
    int key = getchar();
    if (key == EOF || key == 'q' || key == 'Q') exit(0);
    return key;
}

#define PLAYERS 4
#define MAX_ZOMBIES 200
#define MAX_ITEMS 30
#define GAME_TIME 300

// Console colors
#define RED 12
#define GREEN 10
#define YELLOW 14
#define BLUE 9
#define CYAN 11
#define WHITE 15
#define PURPLE 13

// ==========================================
// PLAYER STRUCTURE
// ==========================================

typedef struct
{
    char name[30];
    char role[20];
    int health;
    int ammo;
    int alive;
    int infected;
    int kills;
    int cooldown;
    uint64_t infectionTime;
} Player;

Player player[PLAYERS];

// ==========================================
// STACK - INVENTORY
// ==========================================

#define MEDKIT 1
#define AMMO 2
#define ANTIDOTE 3
#define GRENADE 4

int inventory[MAX_ITEMS];
int top = -1;

const char *itemNames[] = {
    "Empty",
    "Medical Kit",
    "Ammunition",
    "Antidote",
    "Grenade"
};

int push(int item)
{
    if (top == MAX_ITEMS - 1)
        return 0;

    inventory[++top] = item;
    return 1;
}

int pop(void)
{
    if (top == -1)
        return -1;

    return inventory[top--];
}

void displayInventory(void)
{
    printf("\n SHARED INVENTORY: ");

    if (top == -1)
    {
        printf("Empty\n");
        return;
    }

    for (int i = top; i >= 0; i--)
        printf("[%s] ", itemNames[inventory[i]]);

    printf("\n");
}

// ==========================================
// QUEUE - INCOMING ZOMBIES
// ==========================================

typedef struct
{
    int health;
    int damage;
    int boss;
} Zombie;

Zombie zombies[MAX_ZOMBIES];

int front = 0;
int rear = 0;
int zombieCount = 0;

void enqueue(int health, int damage, int boss)
{
    if (zombieCount == MAX_ZOMBIES)
        return;

    zombies[rear].health = health;
    zombies[rear].damage = damage;
    zombies[rear].boss = boss;

    rear = (rear + 1) % MAX_ZOMBIES;
    zombieCount++;
}

void dequeue(void)
{
    if (zombieCount == 0)
        return;

    front = (front + 1) % MAX_ZOMBIES;
    zombieCount--;
}

// ==========================================
// CIRCULAR QUEUE - PLAYER TURNS
// ==========================================

int turnQueue[PLAYERS];
int turnFront = 0;
int turnRear = 0;
int turnCount = 0;

void addPlayer(int id)
{
    if (turnCount == PLAYERS)
        return;

    turnQueue[turnRear] = id;
    turnRear = (turnRear + 1) % PLAYERS;
    turnCount++;
}

int nextPlayer(void)
{
    if (turnCount == 0)
        return -1;

    int id = turnQueue[turnFront];

    turnFront = (turnFront + 1) % PLAYERS;
    turnCount--;

    return id;
}

// ==========================================
// GAME VARIABLES
// ==========================================

int barricade = 100;
int wave = 1;
int totalKills = 0;
int blackout = 0;
int rescueDelay = 0;

uint64_t startTime;

// ==========================================
// DISPLAY FUNCTIONS
// ==========================================

void color(int c)
{
    static const int ansi[] = {97,94,92,96,91,95,93,97}; printf("\033[%dm", ansi[c & 7]);
}

void clearScreen(void)
{
    printf("\033[2J\033[H");
}

int remainingTime(void)
{
    int elapsed = (int)((now_ms() - startTime) / 1000);

    int remaining = GAME_TIME + rescueDelay - elapsed;

    return remaining > 0 ? remaining : 0;
}

void healthBar(int health)
{
    if (health > 60)
        color(GREEN);
    else if (health > 30)
        color(YELLOW);
    else
        color(RED);

    printf("[");

    for (int i = 0; i < 10; i++)
    {
        if (i * 10 < health)
            printf("#");
        else
            printf("-");
    }

    printf("] %3d%%", health);
    color(WHITE);
}

int alivePlayers(void)
{
    int count = 0;

    for (int i = 0; i < PLAYERS; i++)
    {
        if (player[i].alive)
            count++;
    }

    return count;
}

int randomAlivePlayer(void)
{
    int available[PLAYERS];
    int count = 0;

    for (int i = 0; i < PLAYERS; i++)
    {
        if (player[i].alive)
            available[count++] = i;
    }

    if (count == 0)
        return -1;

    return available[rand() % count];
}

void titleScreen(void)
{
    clearScreen();

    color(RED);

    printf("\n\n");
    printf(" =============================================\n");
    printf("              ZOMBIE APOCALYPSE               \n");
    printf("              THE LAST SURVIVORS              \n");
    printf(" =============================================\n");

    color(GREEN);

    printf("\n              .----------.\n");
    printf("             /            \\\n");
    printf("            |   X      X   |\n");
    printf("            |      ^       |\n");
    printf("            |    _____     |\n");
    printf("             \\   |_|_|    /\n");
    printf("              '----------'\n");

    color(YELLOW);

    printf("\n Your campus has been invaded by zombies!\n");
    printf(" A rescue helicopter will arrive in 5 minutes.\n");
    printf(" Survive until rescue arrives.\n");

    color(CYAN);

    printf("\n 4 PLAYERS | RANDOM EVENTS | BOSS WAVES\n");

    color(WHITE);

    printf("\n Press SPACE to begin (Q quits during play)...");
    read_key();
}

// ==========================================
// PLAYER INITIALIZATION
// ==========================================

void initializePlayers(void)
{
    const char *roles[] = {
        "Soldier",
        "Doctor",
        "Engineer",
        "Scout"
    };

    clearScreen();

    color(CYAN);
    printf("\n ========== CREATE YOUR TEAM ==========\n");

    color(WHITE);

    for (int i = 0; i < PLAYERS; i++)
    {
        printf("\n Enter Player %d Name (%s): ",
               i + 1, roles[i]);

        if (fgets(player[i].name,
                  sizeof(player[i].name), stdin) == NULL)
        {
            exit(0);
        }

        if (!strchr(player[i].name, '\n'))
        {
            int ch;

            while ((ch = getchar()) != '\n' && ch != EOF)
            {
                // Discard extra characters.
            }
        }

        player[i].name[
            strcspn(player[i].name, "\r\n")
        ] = '\0';

        if (player[i].name[0] == '\0')
            sprintf(player[i].name, "Player%d", i + 1);

        strcpy(player[i].role, roles[i]);

        player[i].health = 100;
        player[i].ammo = 15;
        player[i].alive = 1;
        player[i].infected = 0;
        player[i].kills = 0;
        player[i].cooldown = 0;

        addPlayer(i);
    }

    push(MEDKIT);
    push(AMMO);
    push(ANTIDOTE);
    push(GRENADE);

    color(GREEN);

    printf("\n Team created successfully!\n");

    color(YELLOW);

    printf("\n Soldier  : Double attack damage");
    printf("\n Doctor   : Heal all survivors");
    printf("\n Engineer : Restore barricade");
    printf("\n Scout    : Discover extra supplies");

    color(WHITE);

    printf("\n\n Press any key to start survival...");
    read_key();
}

// ==========================================
// ZOMBIE WAVES
// ==========================================

void spawnWave(void)
{
    int count = 2 + wave / 3;

    if (count > 8)
        count = 8;

    for (int i = 0; i < count; i++)
    {
        enqueue(20, 5, 0);
    }

    if (wave % 5 == 0)
    {
        enqueue(80, 15, 1);

        color(RED);
        printf("\n WARNING! A ZOMBIE BOSS HAS ARRIVED!\n");
        color(WHITE);

        pause_ms(1200);
    }
}

// ==========================================
// INFECTION SYSTEM
// ==========================================

void checkInfections(void)
{
    for (int i = 0; i < PLAYERS; i++)
    {
        if (player[i].alive && player[i].infected)
        {
            uint64_t elapsed =
                now_ms() - player[i].infectionTime;

            if (elapsed >= 15000)
            {
                player[i].alive = 0;
                player[i].health = 0;
                player[i].infected = 0;

                enqueue(60, 12, 1);

                color(RED);

                printf("\n %s has transformed into a zombie!\n",
                       player[i].name);

                color(WHITE);
            }
        }
    }
}

// ==========================================
// GAME DASHBOARD
// ==========================================

void displayGame(int current)
{
    clearScreen();

    int remaining = remainingTime();

    color(RED);

    printf(" =================================================\n");
    printf("          ZOMBIE APOCALYPSE : SURVIVAL             \n");
    printf(" =================================================\n");

    color(CYAN);

    printf("\n Rescue Helicopter : %02d:%02d",
           remaining / 60, remaining % 60);

    printf("\n Wave              : %d", wave);
    printf("\n Zombies Incoming  : %d", zombieCount);
    printf("\n Total Kills       : %d", totalKills);
    printf("\n Survivors         : %d/4", alivePlayers());

    color(WHITE);

    printf("\n Barricade         : ");
    healthBar(barricade);

    if (zombieCount > 0 && zombies[front].boss)
    {
        color(RED);
        printf("\n\n WARNING: BOSS AT THE FRONT!");
    }

    color(YELLOW);

    printf("\n\n ---------------- TEAM STATUS ----------------\n");

    for (int i = 0; i < PLAYERS; i++)
    {
        if (i == current)
            color(CYAN);
        else
            color(WHITE);

        printf("\n %d. %-12.12s ", i + 1, player[i].name);

        if (player[i].alive)
        {
            healthBar(player[i].health);

            printf(" Ammo: %2d", player[i].ammo);

            if (player[i].infected)
            {
                int left = 15 - (int)(
                    (now_ms() -
                     player[i].infectionTime) / 1000
                );

                color(RED);
                printf(" INFECTED (%ds)", left > 0 ? left : 0);
            }
        }
        else
        {
            color(RED);
            printf("[ ELIMINATED ]");
        }
    }

    color(YELLOW);
    printf("\n\n ---------------------------------------------\n");

    color(WHITE);
    displayInventory();

    color(GREEN);

    printf("\n %s's TURN (%s)\n",
           player[current].name,
           player[current].role);

    color(WHITE);

    printf("\n 1. Attack Zombies");
    printf("\n 2. Heal Teammate");
    printf("\n 3. Search for Supplies");
    printf("\n 4. Repair Barricade");
    printf("\n 5. Use Special Ability");
    printf("\n 6. Use Inventory Item");

    if (player[current].cooldown > 0)
    {
        color(YELLOW);

        printf("\n\n Special ability cooldown: %d turns",
               player[current].cooldown);
    }

    if (blackout)
    {
        color(RED);
        printf("\n BLACKOUT! Attacks may miss.");
    }

    color(WHITE);
}

// ==========================================
// TIMED INPUT
// ==========================================

int timedInput(int maximum, int seconds, int current)
{
    uint64_t begin = now_ms();
    int previous = -1;

    while (remainingTime() > 0)
    {
        checkInfections();

        if (!player[current].alive || alivePlayers() == 0)
            return 0;

        int elapsed = (int)(
            (now_ms() - begin) / 1000
        );

        int left = seconds - elapsed;

        if (left <= 0)
            break;

        if (left != previous)
        {
            int rescue = remainingTime();

            color(left <= 3 ? RED : CYAN);

            printf("\r Choose [1-%d] | Turn: %2ds | Rescue: %02d:%02d  ",
                   maximum, left, rescue / 60, rescue % 60);

            fflush(stdout);
            previous = left;
        }

        if (key_ready())
        {
            int key = read_key();

            if (key == 0 || key == 224)
            {
                read_key();
                continue;
            }

            if (key >= '1' && key <= '0' + maximum)
            {
                color(WHITE);
                printf("\n");
                return key - '0';
            }
        }

        pause_ms(50);
    }

    color(RED);
    printf("\n Time's up!\n");
    color(WHITE);

    return 0;
}

// ==========================================
// ATTACK SYSTEM
// ==========================================

void damageZombies(int id, int damage)
{
    int killed = 0;

    while (damage > 0 && zombieCount > 0)
    {
        if (damage >= zombies[front].health)
        {
            damage -= zombies[front].health;

            dequeue();

            player[id].kills++;
            totalKills++;
            killed++;
        }
        else
        {
            zombies[front].health -= damage;
            damage = 0;
        }
    }

    color(GREEN);

    printf("\n %d zombie(s) eliminated!\n", killed);

    color(WHITE);
}

void attack(int id)
{
    if (zombieCount == 0)
    {
        printf("\n No zombies are nearby!\n");
        return;
    }

    if (player[id].ammo <= 0)
    {
        color(RED);
        printf("\n Out of ammunition! Search for supplies.\n");
        color(WHITE);
        return;
    }

    player[id].ammo--;

    if (blackout && rand() % 100 < 40)
    {
        printf("\n Attack missed due to darkness!\n");
        return;
    }

    int damage = (id == 0) ? 40 : 20;

    printf("\n %s attacks for %d damage!\n",
           player[id].name, damage);

    damageZombies(id, damage);
}

// ==========================================
// HEALING SYSTEM
// ==========================================

void healPlayer(int id, int amount)
{
    if (!player[id].alive)
        return;

    player[id].health += amount;

    if (player[id].health > 100)
        player[id].health = 100;
}

void healTeammate(int current)
{
    printf("\n Select teammate number to heal:\n");

    int choice = timedInput(PLAYERS, 5, current);

    if (choice == 0)
        return;

    int target = choice - 1;

    if (!player[target].alive)
    {
        printf("\n This player has been eliminated.\n");
        return;
    }

    int amount = (current == 1) ? 35 : 15;

    healPlayer(target, amount);

    color(GREEN);

    printf("\n %s has been treated. Health: %d%%\n",
           player[target].name, player[target].health);

    color(WHITE);
}

// ==========================================
// SEARCH FOR SUPPLIES
// ==========================================

void searchSupplies(int id)
{
    int chance = rand() % 100;

    if (chance < 20)
    {
        color(RED);
        printf("\n You found nothing!\n");
    }
    else
    {
        int item = rand() % 4 + 1;

        if (push(item))
        {
            color(GREEN);
            printf("\n You discovered: %s!\n", itemNames[item]);
        }
        else
        {
            color(YELLOW);
            printf("\n Inventory is full!\n");
        }
    }

    if (id == 3)
    {
        player[id].ammo += 3;
        printf("\n Scout bonus: +3 ammunition!\n");
    }

    color(WHITE);
}

// ==========================================
// BARRICADE SYSTEM
// ==========================================

void repairBarricade(int id)
{
    int repair = (id == 2) ? 35 : 15;

    barricade += repair;

    if (barricade > 100)
        barricade = 100;

    color(GREEN);

    printf("\n Barricade repaired! Strength: %d%%\n",
           barricade);

    color(WHITE);
}

// ==========================================
// SPECIAL ABILITIES
// ==========================================

void specialAbility(int id)
{
    if (player[id].cooldown > 0)
    {
        color(RED);
        printf("\n Special ability is on cooldown!\n");
        color(WHITE);
        return;
    }

    color(PURPLE);

    switch (id)
    {
        case 0:
            printf("\n SOLDIER: RAPID FIRE!\n");
            damageZombies(id, 120);
            break;

        case 1:
            printf("\n DOCTOR: TEAM RECOVERY!\n");

            for (int i = 0; i < PLAYERS; i++)
                healPlayer(i, 30);

            break;

        case 2:
            printf("\n ENGINEER: FORTRESS MODE!\n");
            barricade = 100;
            break;

        case 3:
            printf("\n SCOUT: SUPPLY DISCOVERY!\n");

            for (int i = 0; i < 3; i++)
            {
                int item = rand() % 4 + 1;

                if (push(item))
                    printf(" Found: %s\n", itemNames[item]);
            }

            break;
    }

    player[id].cooldown = 4;

    color(WHITE);
}

// ==========================================
// INVENTORY SYSTEM
// ==========================================

void useInventory(int current)
{
    if (top == -1)
    {
        printf("\n Inventory is empty!\n");
        return;
    }

    int item = pop();

    color(CYAN);

    printf("\n Using: %s\n", itemNames[item]);

    switch (item)
    {
        case MEDKIT:
            healPlayer(current, 50);
            printf(" Medical kit used! +50 health.\n");
            break;

        case AMMO:
            player[current].ammo += 10;
            printf(" Received 10 bullets!\n");
            break;

        case ANTIDOTE:
        {
            int target = -1;

            for (int i = 0; i < PLAYERS; i++)
            {
                if (player[i].alive && player[i].infected)
                {
                    if (target == -1 ||
                        player[i].infectionTime <
                        player[target].infectionTime)
                    {
                        target = i;
                    }
                }
            }

            if (target != -1)
            {
                player[target].infected = 0;

                printf(" %s has been cured!\n",
                       player[target].name);
            }
            else
            {
                printf(" Nobody is infected. Antidote saved.\n");
                push(ANTIDOTE);
            }

            break;
        }

        case GRENADE:
            printf(" BOOM! Grenade activated!\n");
            damageZombies(current, 100);
            break;
    }

    color(WHITE);
}

// ==========================================
// RANDOM EVENTS
// ==========================================

void randomEvent(void)
{
    if (rand() % 100 >= 45)
        return;

    int event = rand() % 6;
    int target = randomAlivePlayer();

    if (target == -1)
        return;

    color(YELLOW);

    printf("\n\n ========== RANDOM EVENT ==========\n");

    switch (event)
    {
        case 0:
            color(RED);
            printf("\n POWER CUT! Reduced attack accuracy!\n");
            blackout = 1;
            break;

        case 1:
            color(GREEN);
            printf("\n SUPPLY DROP! Everyone gets 5 bullets!\n");

            for (int i = 0; i < PLAYERS; i++)
            {
                if (player[i].alive)
                    player[i].ammo += 5;
            }

            break;

        case 2:
            color(RED);
            printf("\n ZOMBIE BOSS HAS APPEARED!\n");

            enqueue(100, 15, 1);
            break;

        case 3:
            if (!player[target].infected)
            {
                player[target].infected = 1;
                player[target].infectionTime = now_ms();

                color(RED);

                printf("\n WARNING! %s HAS BEEN INFECTED!\n",
                       player[target].name);

                printf(" Use an antidote within 15 seconds!\n");
            }
            else
            {
                printf("\n Infection is spreading nearby!\n");
            }

            break;

        case 4:
            if (rescueDelay < 60)
            {
                color(RED);
                printf("\n HELICOPTER DELAYED BY 30 SECONDS!\n");
                rescueDelay += 30;
            }
            else
            {
                printf("\n Rescue helicopter is approaching!\n");
            }

            break;

        case 5:
            color(GREEN);
            printf("\n EMERGENCY MEDICAL SUPPLIES FOUND!\n");

            push(MEDKIT);
            push(ANTIDOTE);
            break;
    }

    color(WHITE);

    pause_ms(1800);
}

// ==========================================
// ZOMBIE ATTACK
// ==========================================

void zombieAttack(void)
{
    if (zombieCount == 0)
    {
        color(GREEN);
        printf("\n Area cleared! All zombies eliminated.\n");
        color(WHITE);
        return;
    }

    int damage = 0;

    for (int i = 0; i < zombieCount; i++)
    {
        int index = (front + i) % MAX_ZOMBIES;

        damage += zombies[index].damage;
    }

    // Limit damage per round.
    if (damage > 60)
        damage = 60;

    color(RED);

    printf("\n ZOMBIES ARE ATTACKING!\n");

    int absorbed = damage < barricade ? damage : barricade;

    barricade -= absorbed;
    damage -= absorbed;

    printf(" Barricade absorbed %d damage.\n", absorbed);

    if (damage > 0)
    {
        int target = randomAlivePlayer();

        if (target != -1)
        {
            player[target].health -= damage;

            printf(" %s received %d damage!\n",
                   player[target].name, damage);

            if (player[target].health <= 0)
            {
                player[target].health = 0;
                player[target].alive = 0;
                player[target].infected = 0;

                printf("\n %s HAS BEEN ELIMINATED!\n",
                       player[target].name);
            }
        }
    }

    color(WHITE);

    pause_ms(1500);
}

// ==========================================
// FINAL SCOREBOARD
// ==========================================

void gameOver(void)
{
    clearScreen();

    int survivors = alivePlayers();

    printf("\n =============================================\n");

    if (survivors == PLAYERS)
    {
        color(GREEN);
        printf("\n            PERFECT VICTORY!\n");
        printf("\n     All four survivors escaped safely!\n");
    }
    else if (survivors > 1)
    {
        color(CYAN);
        printf("\n           SURVIVAL VICTORY!\n");
        printf("\n       The rescue helicopter arrived!\n");
    }
    else if (survivors == 1)
    {
        color(YELLOW);
        printf("\n           LAST MAN STANDING!\n");

        for (int i = 0; i < PLAYERS; i++)
        {
            if (player[i].alive)
                printf("\n %s is the only survivor!\n",
                       player[i].name);
        }
    }
    else
    {
        color(RED);
        printf("\n             ZOMBIE TAKEOVER!\n");
        printf("\n         Nobody survived the outbreak.\n");
    }

    color(WHITE);

    printf("\n =============================================\n");
    printf("                FINAL SCOREBOARD\n");
    printf(" =============================================\n");

    printf("\n %-15s %-12s %-8s %-12s\n",
           "NAME", "ROLE", "KILLS", "STATUS");

    printf(" ---------------------------------------------\n");

    int mvp = 0;

    for (int i = 0; i < PLAYERS; i++)
    {
        if (player[i].alive)
            color(GREEN);
        else
            color(RED);

        printf(" %-15.15s %-12s %-8d %-12s\n",
               player[i].name,
               player[i].role,
               player[i].kills,
               player[i].alive ? "SURVIVED" : "ELIMINATED");

        if (player[i].kills > player[mvp].kills)
            mvp = i;
    }

    color(YELLOW);

    printf("\n Most Valuable Player : %s", player[mvp].name);
    printf("\n Total Zombies Killed : %d", totalKills);
    printf("\n Wave Reached         : %d", wave);
    printf("\n Surviving Players    : %d/4", survivors);

    printf("\n Team Score           : %d\n",
           totalKills * 10 + survivors * 100 + wave * 20);

    color(CYAN);

    printf("\n =============================================\n");
    printf("              THANKS FOR PLAYING!\n");
    printf(" =============================================\n");

    color(WHITE);

    printf("\n Press any key to exit...");
    read_key();
}

// ==========================================
// MAIN FUNCTION
// ==========================================

int main(void)
{
    srand((unsigned int)time(NULL));

    setvbuf(stdout, NULL, _IONBF, 0); setvbuf(stdin, NULL, _IONBF, 0); atexit(restore_input);

    titleScreen();
    restore_input();
    initializePlayers();

    startTime = now_ms();

    spawnWave();

    while (alivePlayers() > 0 && remainingTime() > 0)
    {
        int turnsThisRound = turnCount;

        for (int i = 0; i < turnsThisRound; i++)
        {
            checkInfections();

            if (alivePlayers() == 0 || remainingTime() == 0)
                break;

            int current = nextPlayer();

            if (current == -1)
                break;

            if (!player[current].alive)
                continue;

            if (player[current].cooldown > 0)
                player[current].cooldown--;

            displayGame(current);

            printf("\n\n");

            int choice = timedInput(6, 10, current);

            if (remainingTime() == 0)
                break;

            if (!player[current].alive)
                continue;

            switch (choice)
            {
                case 1:
                    attack(current);
                    break;

                case 2:
                    healTeammate(current);
                    break;

                case 3:
                    searchSupplies(current);
                    break;

                case 4:
                    repairBarricade(current);
                    break;

                case 5:
                    specialAbility(current);
                    break;

                case 6:
                    useInventory(current);
                    break;

                default:
                    printf("\n Turn skipped!\n");
            }

            if (player[current].alive)
                addPlayer(current);

            pause_ms(1000);
        }

        if (remainingTime() == 0 || alivePlayers() == 0)
            break;

        checkInfections();

        if (alivePlayers() == 0)
            break;

        zombieAttack();

        if (alivePlayers() == 0 || remainingTime() == 0)
            break;

        blackout = 0;

        randomEvent();

        if (remainingTime() == 0)
            break;

        wave++;

        spawnWave();
    }

    gameOver();

    return 0;
}
