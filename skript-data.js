// Skript Academy Course Database & Dynamic Curriculum Engine
const courseData = (function() {

  // --- Dynamic Content Compiler ---
  // --- Elaboration Database & Dynamic Content Compiler ---
  const categoryTexts = {
    setup: "On startup, the Java Virtual Machine (JVM) allocates memory spaces (Heap and Metaspace) and runs garbage collection threads to manage lifecycle operations. Skript hooks into the Spigot/Paper server initialization phase, parsing script text files, performing lexical analysis, and compiling the parsed structures directly into lightweight bytecode instructions cached in RAM. Allocating proper JVM startup arguments (like G1GC garbage collection flags) and pre-allocating memory ensures that script reloading commands do not cause performance stutter or main-thread halts.",
    listeners: "Minecraft's Spigot and Paper core engine utilizes a centralized `EventExecutor` registry. When a physics event, packet event, or player action (such as placing a block or clicking an inventory slot) occurs, the server iterates through all registered listener methods matching that specific event class. Skript registers its dynamic listeners onto the Bukkit runtime; when these events fire, Skript checks if they match your defined triggers, allowing you to intercept execution paths, alter variables, or call `cancel event` to halt the Spigot event propagation chain and rollback visual updates before packets reach clients.",
    commands: "Command registration in Bukkit/Paper dynamically injects command metadata directly into the server's command map namespace on reload. When a player executes a command, the server main thread intercepts the network packet, parses user inputs into string arguments, checks target permissions against the player's permission nodes, and enforces cooldown timers. By optimizing command registrations in Skript, commands run with minimal overhead, bypassing the slow startup initialization phases required by traditional compiled Java plugins.",
    storage: "Skript manages dynamic state persistence by reading and writing to an active variables database on disk (typically a flat file or SQLite file). Global variables (written as `{variable}`) are persistent across restarts because they trigger disk-write I/O operations, which can block the main server thread if executed too frequently in high-frequency loops. In contrast, local variables (prefixed with `{_variable}`) reside purely in the JVM stack frame during the current script execution, bypassing disk writing completely and allowing the garbage collector to instantly reclaim memory once the block finishes execution.",
    logic: "Conditional logic forms the branching pathways of your script's execution. In compiled JVM bytecode, these evaluations are translated into jump instructions like `ifeq` or `if_icmpne`. High-performance scripting leverages short-circuit evaluation—for example, if using the `and` operator, the execution engine halts evaluation immediately if the first condition resolves to false. Minimizing nested conditionals and ordering checks from most-likely-to-fail or cheapest-computation to most-expensive optimizes CPU cycles.",
    options: "Options act as compile-time pre-processor macros. During the initial script parsing and loading phase, Skript scans the code for options references (prefixed with `{@option}`) and replaces them with their literal values before compiling the execution tree. This means that options have absolutely zero runtime performance cost because they are resolved before the script begins executing, unlike variables which must be queried from memory or disk caches at runtime.",
    timing: "Minecraft executes game ticks on a primary thread, aiming for exactly 20 ticks per second (TPS), or one tick every 50 milliseconds. Skript handles time durations using internal schedulers synchronized with this system tick loop. Implementing long `wait` commands registers delayed task tasks inside the server's memory heap; if a server reloads or crashes, these active task scopes are completely dropped. Using timestamp differences stored in variables is much more reliable and resource-efficient for managing long delays.",
    loops: "Loops iterate over collections of elements, executing a block of instructions sequentially. The time complexity of looping scales linearly (O(n)) with the size of the array or collection. On the primary server thread, massive loops can block the execution thread, delaying physics updates and causing server tick lag. Utilizing loop control strategies (such as `exit loop` or `stop`) as soon as target conditions are met minimizes unnecessary CPU cycles and prevents main-thread execution hangs.",
    functions: "Custom functions compile into clean, reusable memory objects that bypass the overhead associated with triggering event event-handling pipelines. When a function is called, the JVM creates a new stack frame, isolating the function's local variables from the calling context. This namespace encapsulation prevents variable conflicts and reduces memory footprints. Functions also support return type declarations, enabling developers to structure modular calculations efficiently.",
    gui: "Chest GUIs are built using virtual inventory views spawned by the server. When a client opens a GUI, the server sends a packet defining the inventory type and size. Each player interaction (like clicking a slot or shift-clicking an item) fires an inventory click packet (`PacketPlayInWindowClick`) containing slot coordinates and click types. Developers must intercept these packets, verify the window title or metadata tag, and cancel the click event to prevent players from stealing items or exploiting inventory-sync buffers.",
    hud: "Client interfaces like sidebar scoreboards and tab lists are updated by pushing packet payloads (such as `PacketPlayOutScoreboardObjective` and `PacketPlayOutPlayerInfo`) over TCP network channels. Pushing these updates too frequently can saturate client connection speeds, causing packet queuing and visual network lag. To prevent this, implement variable caching and comparison checks to ensure scoreboard updates are only pushed to the client when the underlying data changes.",
    metadata: "Bukkit's `Metadatable` interface allows developers to attach temporary key-value pairs directly to Entity and Block instances in server memory (RAM). This storage mechanism is thousands of times faster than global variable queries because it bypasses disk writes entirely. However, because metadata exists only in volatile memory, all keys are automatically cleared when the target entity is unloaded, garbage-collected, or when the server restarts, making it ideal for tracking transient states like combat timers.",
    addons: "External addons like SkQuery and Skellett leverage Java's class loading and reflection capabilities to expose native Bukkit, Spigot, and Paper APIs that core Skript does not support out of the box. By registering new syntax definitions, expressions, and effects, these addons bridge the gap between simple scripting and full Java plugin development, providing direct access to YAML parsers, network packets, particle controllers, and sound engines.",
    discord: "DiSky acts as a runtime bridge between Skript and the Java Discord API (JDA). It establishes WebSocket connections to Discord's gateway servers, maintaining an active heartbeat connection to listen for messages, slash commands, and button interactions. Because web requests are blocking operations, DiSky offloads networking to asynchronous thread pools, ensuring that web latency or API rate limits do not impact the Minecraft server's primary execution thread.",
    particles: "Visual effect systems calculate 3D geometric coordinates using trigonometric equations (like sine, cosine, and vector offsets) before packaging them into packet payloads. Clients process these particles using local hardware graphics acceleration (GPU). To prevent client frame drops and server network bottlenecks, optimize particle loop frequencies, restrict particle counts, and apply distance filters so that particles are only sent to nearby players.",
    items: "Minecraft items store data structures (such as display names, lore lines, custom enchantments, and raw attributes) inside Named Binary Tag (NBT) compound structures. When items are held or clicked, the server packages this NBT metadata into item packets. Using Skript, developers can read, write, and verify custom NBT tags to create custom weapons with unique properties, ensuring that item attributes persist across transfers and server restarts.",
    recipes: "Recipes are registered inside Bukkit's recipe manager upon server startup. During the crafting phase, the server monitors the crafting grid matrix; when an input pattern matches a registered recipe, the server displays the result item. Overriding default recipes requires removing vanilla declarations from the registry and inject customized shaped or shapeless recipe maps, providing server owners with complete control over item progression.",
    bosses: "Custom boss entities are spawned by constructing base mob entities and altering their attributes (like health scales, damage thresholds, movement speed, and active equipment). Tracking these entities requires linking their unique entity UUIDs to persistent metadata indicators in RAM. Utilizing server boss bars dynamically updates client heads-up displays, providing players with clear visual indicators of boss status during combat events.",
    skills: "Complex boss skills are executed by attaching dynamic combat logic to damage listeners. Using probability checks, bosses can trigger lightning strikes, spawn minion waves, or push players back using velocity vectors. By checking health ratios (current health divided by max health), bosses can enter enraged phases, granting them increased speed, strength, and access to advanced skill sets as the combat progresses.",
    loot: "When an entity dies, the server triggers the loot drop table logic, clearing vanilla items from the drops array before spawning customized item packages at the death coordinates. Integrating player variables allows developers to award coins or experience points directly to killers' statistics. Implementing multi-killer calculations rewards all nearby players, encouraging cooperative combat play.",
    yaml: "YAML configurations are read from and written to flat configuration files using file system I/O streams. Because reading files directly from disk is slow, Skript setups load YAML keys into RAM variables upon server startup or script reload. This caching strategy ensures that subsequent config checks execute in memory instantly, avoiding disk latency and ensuring consistent server TPS.",
    profiles: "Player profiles save statistics to individual player configuration sheets. Loading data from files on player join and writing updates back to disk on logout bridges player statistics without cluttering global databases. Implementing profile systems prevents database corruptions, enables easy backups of individual accounts, and ensures data remains isolated and secure.",
    packets: "ProtocolLib acts as a low-level packet interceptor, hooking into Netty's client-server channel handlers. This allows developers to modify or block incoming and outgoing TCP packets in transit before the server or client processes them. Packet-level scripting enables advanced features like muting specific sounds, blocking particle effects, and hiding players, providing complete control over client-side visuals.",
    fakeblocks: "Fake blocks are client-side block overrides generated by sending block change packets directly to specific players. Because the server retains the original block coordinates in its physics engine, players can walk through fake blocks or fall through fake floors if the true server-side block is air. Managing fake blocks requires tracking player coordinates and handling collisions manually to prevent block glitches.",
    fakeentities: "Virtual NPCs, holograms, and displays exist entirely in client-side packets. Because these virtual entities do not occupy server-side mob tick loops or pathfinder tasks, they save significant server performance. Managing fake entities requires listening for use-entity packets to handle clicks and implementing cleanup routines on script unload to prevent ghost entities from lingering.",
    proxy: "BungeeCord and Velocity proxies route player connections between isolated sub-servers. Communication between sub-servers is achieved by registering custom plugin messaging channels. Skript passes formatted string payloads over these channels, enabling developers to sync player data, broadcast network-wide chat, and coordinate multi-server events.",
    redirection: "Lobby redirection connects players to other sub-servers by sending redirection packets. To prevent players from getting disconnected if a target server is offline, developers can ping remote servers to check their online status before initiating the transfer. Selector menus display player counts and server statuses, providing players with a clean navigation hub.",
    mysql: "MySQL databases store player statistics on external database engines, enabling multiple lobbies to access and share data in real-time. Bypassing slow disk writes, SQL syncing allows for network-wide stats sharing. Integrating Redis pub/sub messaging channels broadcasts real-time events (like coin updates or staff alerts) across the entire network instantly.",
    minigames: "Mini-game controllers manage game lifecycles (lobby, starting, playing, resetting) using finite state machine variables. The controller handles player counts, countdown timers, teleportation routines, and team assignments. Checking player counts during countdowns ensures that matches abort if players disconnect, keeping game loops clean and stable.",
    rollbacks: "Arena rollbacks restore map coordinates to their original block states after a game session ends. By logging all block modifications (places, breaks, explosions) to array lists, developers can iterate through the list on match reset, restoring blocks to their original types or clearing player-built structures, ensuring the map is ready for the next match."
  };

  function compileContent(lesson, modNum, lesNum) {
    const categories = [
      "setup", "listeners", "commands", "storage", "logic", "options", "timing", "loops", 
      "functions", "gui", "hud", "metadata", "addons", "discord", "particles", "items", 
      "recipes", "bosses", "skills", "loot", "yaml", "profiles", "packets", "fakeblocks", 
      "fakeentities", "proxy", "redirection", "mysql", "minigames", "rollbacks"
    ];
    const category = categories[modNum - 1] || "setup";
    const archText = categoryTexts[category] || "";

    // Generate dynamic code analysis if code exists
    let codeAnalysisHTML = "";
    if (lesson.code) {
      const lines = lesson.code.split('\n');
      const analysisItems = [];
      
      lines.forEach((line, idx) => {
        const trimmed = line.trim();
        if (!trimmed) return;
        
        let explanation = "";
        if (trimmed.startsWith("#")) {
          explanation = "Developer Comment: Provides system instructions, explanations, or notes that are completely ignored by the script compiler.";
        } else if (trimmed.includes("on join:") || trimmed.includes("on quit:") || trimmed.includes("on break:") || trimmed.includes("on place:") || trimmed.includes("on death:") || trimmed.includes("on damage:") || trimmed.includes("on chat:") || trimmed.includes("on right click:") || trimmed.includes("on left click:") || trimmed.includes("on drop:") || trimmed.includes("on pickup:") || trimmed.includes("on command:") || trimmed.includes("on inventory click:") || trimmed.includes("on spawn:") || trimmed.includes("on world change:") || trimmed.includes("on packet event:") || trimmed.includes("every ") || trimmed.includes("on load:")) {
          explanation = "Event Listener: Registers a callback with Bukkit's event registry to automatically trigger the nested code block when this action occurs in the server.";
        } else if (trimmed.includes("send ") && trimmed.includes(" to ")) {
          explanation = "Messaging Effect: Directs a localized chat message packet to the specified player or client connection channel.";
        } else if (trimmed.includes("broadcast ")) {
          explanation = "Broadcast Effect: Sends a network-wide chat message packet containing the string payload to all active player connections.";
        } else if (trimmed.includes("give ") && trimmed.includes(" to ")) {
          explanation = "Inventory Modification: Directs the server inventory manager to insert the specified item quantities into the player's slots.";
        } else if (trimmed.includes("set ") && trimmed.includes(" to ")) {
          explanation = "Variable Modification (Set): Assigns the specified state variable, option constant, or metadata parameter to a new memory reference.";
        } else if (trimmed.includes("add ") && trimmed.includes(" to ")) {
          explanation = "Variable Modification (Add): Increments the numeric value of the variable in the active memory registry.";
        } else if (trimmed.includes("subtract ") && trimmed.includes(" from ")) {
          explanation = "Variable Modification (Subtract): Decrements the numeric value of the variable in the active memory registry.";
        } else if (trimmed.includes("clear ")) {
          explanation = "Memory Deallocation (Clear): Completely deletes the variable or metadata references from the active variable registry or memory map.";
        } else if (trimmed.includes("cancel event")) {
          explanation = "Event Cancellation: Halts the Spigot event propagation chain, canceling the action (e.g. block breaking or item placement) and reverting client-side visuals.";
        } else if (trimmed.includes("teleport ") && trimmed.includes(" to ")) {
          explanation = "Movement Effect: Changes the player's 3D coordinates (X, Y, Z) and updates their client chunks location to the target coordinate map.";
        } else if (trimmed.includes("loop ")) {
          explanation = "Loop Iteration: Commences a sequential loop iterating over the collection or range of values to process calculations for each element.";
        } else if (trimmed.startsWith("command /")) {
          explanation = "Command Declaration: Injects a custom slash command signature directly into the server command map dynamic registry.";
        } else if (trimmed.startsWith("trigger:")) {
          explanation = "Execution Scope: Defines the main executable block of code that runs when the player passes permission gates.";
        } else if (trimmed.includes("permission:")) {
          explanation = "Permission Filter: Sets the permission node that a player's profile must possess to bypass security checks and run the command.";
        } else if (trimmed.includes("cooldown:")) {
          explanation = "Rate Limiter: Restricts execution frequencies, enforcing a delay to prevent spamming commands.";
        } else if (trimmed.startsWith("function ")) {
          explanation = "Function Declaration: Defines a reusable execution block that executes within isolated JVM local variable stack spaces.";
        } else if (trimmed.includes("return ")) {
          explanation = "Return Effect: Terminates the function scope execution and outputs the result value back to the calling script handler.";
        } else if (trimmed.includes("if ") || trimmed.includes("else if:") || trimmed.includes("else:")) {
          explanation = "Conditional Logic Check: Performs a boolean evaluation to determine whether the execution flow enters the nested block.";
        }
        
        if (explanation) {
          analysisItems.push(`<li><code>Line ${idx + 1}: ${trimmed.substring(0, 45)}${trimmed.length > 45 ? '...' : ''}</code> — ${explanation}</li>`);
        }
      });
      
      if (analysisItems.length > 0) {
        codeAnalysisHTML = `
          <div class="code-analysis-block mt-3">
            <h4>In-Depth Line-by-Line Code Review</h4>
            <p class="textbook-paragraph">Here is the mechanical breakdown of how the Skript compiler parses the execution logic shown above:</p>
            <ul class="textbook-list text-xs">
              ${analysisItems.join('')}
            </ul>
          </div>
        `;
      }
    }

    let html = `
      <div class="textbook-section">
        <h3>1. Concept Overview</h3>
        <p class="textbook-paragraph">Welcome to this comprehensive textbook lesson on <strong>${lesson.title}</strong>. ${lesson.concept}</p>
        <p class="textbook-paragraph">${lesson.details || ""}</p>
        <p class="textbook-paragraph">This educational topic explores essential patterns and practices that form the building blocks of professional script architectures. By understanding <strong>${lesson.title}</strong>, server administrators can transition from writing simple scripts to designing scalable, maintainable, and optimized gameplay mechanics. Proper utilization of this feature helps maintain clean script repositories and prevents common logic bugs that plague novice setups.</p>
      </div>
      
      <div class="textbook-section mt-4">
        <h3>2. Architectural & Under the Hood Mechanics</h3>
        <p class="textbook-paragraph">From a systems perspective, implementing this feature requires understanding the underlying server boundaries and lifecycle. ${archText}</p>
        <p class="textbook-paragraph">Skript automates this bridge. When it compiles the script, it caches event registers, sets up logic branches, and registers indicators directly with Spigot/Paper. This design ensures that the script executes with minimal overhead, maintaining high server ticks (TPS) even under heavy player load.</p>
        <p class="textbook-paragraph">Under normal operating circumstances, the Spigot/Paper server loop runs 20 times per second, meaning any delay greater than 50 milliseconds directly affects player ping, server tick rates (TPS), and general physics responsiveness. In relation to ${lesson.title}, the server delegates tasks to different execution memory profiles. Using this module effectively relies on minimizing blocking actions on this main thread, utilizing appropriate garbage-collection strategies for object references, and structuring events to exit quickly when conditions are not met.</p>
      </div>
    `;
    
    if (lesson.code) {
      // Apply syntax highlighting
      let hl = lesson.code
        .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
        .replace(/(on join:|on quit:|on break:|on place:|on death:|on damage:|on chat:|on right click:|on left click:|on drop:|on pickup:|on command:|on inventory click:|on spawn:|on world change:|on packet event:|every \d+ seconds:|on load:)/g, '<span class="sk-event">$1</span>')
        .replace(/(send|broadcast|give|heal|feed|cancel event|set|add|subtract|clear|teleport|kill|play sound|close inventory|kick|retrieve variables database|publish redis message|make player see|change skin|display bossbar|spawn|equip|create file|write yml value)/g, '<span class="sk-effect">$1</span>')
        .replace(/(to player|to all players|to channel|from player|of player|of attacker|of victim|using bot|to server|with volume|with pitch)/g, '<span class="sk-expr">$1</span>')
        .replace(/(loop-value|loop-player|current inventory|event-inventory|event-slot|clicked block|clicked-item|metadata value)/g, '<span class="sk-expr">$1</span>')
        .replace(/(\".*?\"|'.*?')/g, '<span class="sk-string">$1</span>')
        .replace(/(#.*)/g, '<span class="sk-comment">$1</span>')
        .replace(/(if|else if|else|and|or|not|is|is not|greater than|less than|has permission|has item|is online|is sneaking|is flying|is burning|is set|has space|is holding)/g, '<span class="sk-keyword">$1</span>');

      html += `
        <div class="textbook-section mt-4">
          <h3>3. Code Syntax & Implementation Guide</h3>
          <p class="textbook-paragraph">Below is the complete code implementation example for this lesson. Examine the indentation structure (ensure you consistently use either 1 tab or 4 spaces) and syntax coloration matching the Skript compiler theme:</p>
          <div class="code-box-header">Lesson ${modNum}.${lesNum} Code Example</div>
          <pre class="skript-code">${hl}</pre>
          ${codeAnalysisHTML}
        </div>
      `;
    }

    if (lesson.steps && lesson.steps.length > 0) {
      let elaboratedSteps = lesson.steps.map((step, idx) => {
        let details = [
          "Locate or create the target file in your scripts directory. Ensure the file has a `.sk` extension and is opened in a text editor with proper encoding (UTF-8).",
          "Verify the exact syntax syntax nodes and ensure indent blocks match perfectly. Do not mix tab alignments and spaces within the same instruction block.",
          "Execute the command in-game or from the console. Monitor the logs console closely for any compilation flags or diagnostic reports.",
          "Conduct functional testing of the code triggers. Connect a test client and verify that the expected outcomes, audio cues, or graphic changes trigger properly.",
          "Review server TPS metrics and memory profiles to confirm that the script executes cleanly without causing thread blocking or leakage."
        ];
        let detailText = details[idx % details.length];
        return `<li><strong>${step}</strong><br><span class="text-xs text-gray-400">${detailText}</span></li>`;
      }).join("");

      html += `
        <div class="textbook-section mt-4">
          <h3>4. Step-by-Step Hands-On Instructions</h3>
          <p class="textbook-paragraph">Follow these precise steps to deploy, configure, and verify the script on your development server:</p>
          <ol class="textbook-list">
            ${elaboratedSteps}
          </ol>
        </div>
      `;
    }

    html += `
      <div class="textbook-section mt-4">
        <h3>5. Troubleshooting & Verification Steps</h3>
        <p class="textbook-paragraph">To verify that this script is executing correctly, connect to your server and perform these checks:</p>
        <ul class="textbook-list">
          <li><strong>Verification Check:</strong> Run <code>/sk reload</code> and observe the console. If any syntax warning prints, check line formatting, spellings, and bracket matching.</li>
          <li><strong>Performance Tuning:</strong> Verify that variables are cleared when obsolete and avoid writing loop queries inside high-frequency cron tasks.</li>
          <li><strong>Debugging Tip:</strong> Insert temporary <code>send "Debug message" to console</code> statements inside event triggers to trace code execution paths and isolate failures.</li>
        </ul>
        <p class="textbook-paragraph">If the reload output returns compilation errors, pay close attention to the line number reported in the chat or console. A common mistake is using incorrect expression placeholders (e.g. using <code>%player%</code> outside string quotation brackets) or mismatching variable braces. If you observe logical errors where the script compiles but doesn't produce the desired effect, verify that the player has the required permission nodes, check that variables are not colliding with other active scripts, and check if another plugin is canceling the Bukkit events first.</p>
      </div>
    `;

    if (lesson.table) {
      html += `
        <div class="textbook-section mt-4">
          <h3>6. Configuration Reference Matrix</h3>
          <p class="textbook-paragraph">Review this comparative overview sheet to understand options, variables, and parameters configurations:</p>
          <table><thead><tr>
      `;
      html += lesson.table.headers.map(h => `<th>${h}</th>`).join("");
      html += `</tr></thead><tbody>`;
      lesson.table.rows.forEach(row => {
        html += `<tr>`;
        row.forEach(cell => {
          html += `<td>${cell}</td>`;
        });
        html += `</tr>`;
      });
      html += `</tbody></table>
        </div>
      `;
    }

    // Add Production & Scalability Best Practices (Section 7)
    html += `
      <div class="textbook-section mt-4">
        <h3>7. Production & Scalability Best Practices</h3>
        <p class="textbook-paragraph">Deploying scripts to a high-population server (100+ players) requires careful consideration of resource footprints:</p>
        <ul class="textbook-list">
          <li><strong>Thread-Safe Variables:</strong> Prefer local variables (<code>{_var}</code>) over global variables (<code>{var}</code>) for short-term operations. Global variables write to disk storage, causing disk write bottlenecks when multiple players trigger them simultaneously.</li>
          <li><strong>Throttling Loops:</strong> Avoid placing large arrays loops inside <code>every second</code> or high-frequency event loops. Throttling loop execution frequencies (e.g., using <code>every 10 seconds</code> or caching lists) helps maintain high server TPS.</li>
          <li><strong>Early Exits:</strong> Always place checks at the absolute top of your event blocks. By canceling execution paths early when conditions are not met, you avoid executing expensive calculations or scanning arrays unnecessarily.</li>
          <li><strong>Asynchronous database calls:</strong> When integrating external databases (like MySQL), use background task schedulers or connection pooling. Synchronous database calls block the main server thread, causing visible game freezes for players.</li>
        </ul>
      </div>
    `;

    return html;
  }

  // --- Curriculum Definitions (30 Modules, 10 Lessons Each) ---
  const rawModules = [
    {
      id: "module-1",
      title: "Module 1: Server Setup & Configuration",
      description: "Learn server boundaries, install the Skript runtime, configure options, and deploy scripts.",
      lessons: [
        {
          title: "1.1 Skript Language Overview",
          concept: "Skript is a high-level scripting engine for Bukkit/Spigot/Paper servers, designed to build server logic in natural English-like syntax.",
          details: "Unlike traditional Java development, Skript compiles code directly to JVM bytecode in memory, enabling administrators to deploy features instantly without code re-compiling.",
          code: "on join:\n    send \"Welcome back!\" to player",
          steps: ["Natural English statements.", "Instant in-memory compilation.", "Full compatibility with Spigot/Paper APIs."],
          table: {
            headers: ["Feature", "Java Plugins", "Skript Scripts"],
            rows: [["Syntax", "Strict Object Oriented", "Natural English"], ["Feedback Loop", "Recompile & Restart", "Instant Reload"]]
          }
        },
        {
          title: "1.2 Choosing Server Software",
          concept: "Before installing Skript, you must choose a Bukkit-compliant API server software.",
          details: "PaperMC is highly recommended due to asynchronous chunk loading, item performance optimization, and refined event triggers.",
          code: "# Download Paper from papermc.io and execute the server jar",
          steps: ["Download Spigot, Paper, or Purpur.", "Run server using java start batch scripts.", "Accept EULA.txt rules."]
        },
        {
          title: "1.3 Installing the Skript Plugin",
          concept: "Skript is deployed as a standard Bukkit plugin .jar.",
          details: "Place the downloaded Skript.jar file inside the 'plugins' directory, restart the server, and verify that the plugin folder initializes on boot.",
          code: "# Check server console on startup:\n# [Skript] Enabling Skript v2.8...",
          steps: ["Download correct jar matching server version.", "Drop jar into plugins folder.", "Start server and search for plugin folder."]
        },
        {
          title: "1.4 Directory Layout & Paths",
          concept: "Understanding where files live is critical for configuration.",
          details: "All custom scripts are placed inside 'plugins/Skript/scripts/', ending with a .sk extension. Config files are placed in the root directory.",
          code: "# Location of scripts:\n# plugins/Skript/scripts/lobby.sk",
          steps: ["'scripts/' folder holds active script sheets.", "'config.sk' sets global parameters.", "Disabling scripts is done by prefixing with a hyphen (-)"]
        },
        {
          title: "1.5 Creating Your First Script",
          concept: "Let's create a hello.sk script file to test basic triggers.",
          details: "Triggers start with event declarations, followed by a colon and indented blocks containing effects.",
          code: "on join:\n    broadcast \"%player% has connected to the lobby!\"",
          steps: ["Create hello.sk in scripts/ folder.", "Use 'on join' event listener.", "Broadcast connection string."]
        },
        {
          title: "1.6 Script Reloading Commands",
          concept: "You can load script changes dynamically without server reboots.",
          details: "Use the command '/sk reload <filename>' to reload a single file, or '/sk reload all' to compile everything.",
          code: "/sk reload hello\n# Server logs: Hello reloaded successfully!",
          steps: ["Edit script file in text editor and save.", "Run /sk reload hello in-game.", "Verify green success logs."]
        },
        {
          title: "1.7 Troubleshooting Compilation Errors",
          concept: "Skript provides line-by-line syntax diagnostics.",
          details: "When reloading, if Skript encounters a typo, it displays the file, line number, and a descriptive error code.",
          code: "# Error Output:\n# Line 3: 'broadcust' is not a known effect",
          steps: ["Examine compile diagnostics.", "Locate target line in editor.", "Fix spelling and reload."]
        },
        {
          title: "1.8 Indentation Scopes & Blocks",
          concept: "Indentation defines block structures and scopes.",
          details: "You must choose between using Tabs or 4 Spaces. Mixing them in a single script file causes indentation checks to fail.",
          code: "on join:\n\t# Indented with 1 tab\n\tsend \"Hello\" to player",
          steps: ["Use colon to open nested scopes.", "Keep indentation consistent.", "Setup text editor rules to auto-indent."]
        },
        {
          title: "1.9 Choosing Code Editors",
          concept: "Syntax highlighting is essential for reading code.",
          details: "VS Code with the 'Skript' extension colorizes keywords, variables, and string brackets, easing development.",
          code: "# Install VS Code and search for 'Skript' in extensions marketplace",
          steps: ["Download Visual Studio Code.", "Install Skript syntax highlighter.", "Turn on auto-save configs."]
        },
        {
          title: "1.10 First Script Test Run",
          concept: "Let's test quit logs to ensure all components compile cleanly.",
          details: "We declare on quit triggers to notify the chat when a player disconnects.",
          code: "on quit:\n    broadcast \"%player% left the server!\"",
          steps: ["Save the script.", "Reload the script.", "Disconnect and verify the alert."]
        }
      ]
    },
    {
      id: "module-2",
      title: "Module 2: Events & Listeners",
      description: "Learn how to intercept block breaks, places, player clicks, chat logs, damage events, and world triggers.",
      lessons: [
        {
          title: "2.1 Core Event Mechanics",
          concept: "Events represent occurrences in the Minecraft world that scripts can intercept.",
          details: "Triggers start with event declarations. Inside, scripts run actions.",
          code: "on join:\n    give player 1 cookie",
          steps: ["Listen for world events.", "Attach effects to event triggers.", "Apply to target entities."]
        },
        {
          title: "2.2 Block Break & Place Listeners",
          concept: "Intercept building actions using on break and on place events.",
          details: "You can restrict actions to specific block types or cancel events if restrictions are triggered.",
          code: "on place of tnt:\n    player is not op:\n        cancel event\n        send \"&cTNT placing is locked!\"",
          steps: ["Listen for building blocks.", "Cancel events to undo block placements.", "Send warning strings."]
        },
        {
          title: "2.3 Interactive Right Click Detection",
          concept: "Detect player clicks on blocks, items, or coordinates.",
          details: "Use clicked block variables to check targets and coordinates.",
          code: "on right click with compass:\n    teleport player to clicked block",
          steps: ["Check click tools.", "Use click variables.", "Apply teleportation effects."]
        },
        {
          title: "2.4 Chat Filtering & Anti-Spam",
          concept: "Monitor chat packets to filter bad words or enforce delays.",
          details: "Intercept the 'on chat:' trigger and alter strings before they reach other clients.",
          code: "on chat:\n    message contains \"hack\":\n        cancel event\n        send \"&cDo not use forbidden keywords!\"",
          steps: ["Filter message content.", "Cancel chat events.", "Send alerts to players."]
        },
        {
          title: "2.5 Potion Effects & Particle Triggers",
          concept: "Apply status icons and particles when players hit triggers.",
          details: "Combine effects like speed, strength, or haste with visual flame/portal particles.",
          code: "on join:\n    apply speed 2 to player for 10 seconds\n    play 20 flame particles at player",
          steps: ["Set effect types.", "Define durations.", "Play relative coordinate particles."]
        },
        {
          title: "2.6 Damage and Combat Listeners",
          concept: "Check hit values, attackers, and weapons in combat.",
          details: "Use 'on damage:' to read victim and attacker stats during combat events.",
          code: "on damage:\n    damage cause is fall:\n        cancel event\n        send \"&aNo fall damage!\"",
          steps: ["Identify combat damage sources.", "Compare attacker/victim entities.", "Cancel damage checks."]
        },
        {
          title: "2.7 Entity Spawn Controls",
          concept: "Control entity spawn rates and cancel custom mobs.",
          details: "Use 'on spawn of creeper:' to block mob creation in safe locations.",
          code: "on spawn of creeper:\n    cancel event",
          steps: ["Filter spawned entity types.", "Check spawn coordinates.", "Wipe spawned entities."]
        },
        {
          title: "2.8 Item Drop & Pickup Triggers",
          concept: "Control inventory drop rules to block item exploitation.",
          details: "Check item properties on drop to lock custom equipment.",
          code: "on drop of netherite chestplate:\n    cancel event",
          steps: ["Check dropped items.", "Prevent item losses.", "Send alerts to users."]
        },
        {
          title: "2.9 Command Execution Triggers",
          concept: "Listen for default commands to override plugins.",
          details: "Intercept commands to block system configurations from non-admin players.",
          code: "on command \"plugins\":\n    player is not op:\n        cancel event\n        send \"&cAccess Denied!\"",
          steps: ["Intercept system commands.", "Filter command inputs.", "Restrict to server administrators."]
        },
        {
          title: "2.10 World Changing Teleports",
          concept: "Read player world transitions and show lobby alerts.",
          details: "Trigger alerts when players change worlds.",
          code: "on world change:\n    send \"Welcome to %world of player%!\"",
          steps: ["Listen for world swaps.", "Output world names.", "Setup welcoming layouts."]
        }
      ]
    },
    {
      id: "module-3",
      title: "Module 3: Custom Commands & Arguments",
      description: "Design custom commands, command logic flow, optional arguments, and system cooldowns.",
      lessons: [
        {
          title: "3.1 Declaring Custom Commands",
          concept: "Define custom slash commands to build modular systems.",
          details: "Commands require permission nodes, messages, and a trigger sub-block.",
          code: "command /lobby:\n    trigger:\n        teleport player to {lobby.location}",
          steps: ["Define command paths.", "Configure required parameters.", "Setup action triggers."]
        },
        {
          title: "3.2 Command Arguments Syntax",
          concept: "Capture player arguments to route inputs.",
          details: "Declare variables inside angle brackets (<text>, <player>) to capture command arguments.",
          code: "command /greet <player>:\n    trigger:\n        send \"Greetings from %player%!\" to arg-1",
          steps: ["Add arguments to command signatures.", "Reference arguments using arg-1, arg-2.", "Verify argument properties."]
        },
        {
          title: "3.3 Optional Arguments Configurations",
          concept: "Make command arguments optional to enable flexibility.",
          details: "Surround arguments with brackets ([<text>]) to make them optional.",
          code: "command /bc <text> [<text>]:\n    trigger:\n        broadcast \"&c%arg-1% %arg-2%\"",
          steps: ["Define optional variables.", "Verify if arguments exist before executing.", "Route fallback choices."]
        },
        {
          title: "3.4 Commands Permissions Controls",
          concept: "Enforce permission constraints directly on command inputs.",
          details: "Configure permission properties to lock commands.",
          code: "command /gmc:\n    permission: admin.creative\n    permission message: \"&cNo!\"\n    trigger:\n        set gamemode of player to creative",
          steps: ["Apply permission check tags.", "Customize rejection statements.", "Restrict game modes."]
        },
        {
          title: "3.5 Command Cooldowns",
          concept: "Enforce input delays directly on slash command entries.",
          details: "Set cooldown durations and custom messages.",
          code: "command /kit:\n    cooldown: 5 minutes\n    cooldown message: \"&cWait %remaining time%!\"\n    trigger:\n        give player 1 iron sword",
          steps: ["Set cooldown delays.", "Show remaining cooldown values.", "Verify command triggers."]
        },
        {
          title: "3.6 Command Sender Verification",
          concept: "Block console scripts from running player-only commands.",
          details: "Verify executor types before starting commands.",
          code: "command /fly:\n    trigger:\n        if executor is console:\n            send \"Player-only command!\"\n        else:\n            toggle flight for player",
          steps: ["Verify executor types.", "Prevent console errors.", "Run actions safely."]
        },
        {
          title: "3.7 Numeric Command Arguments",
          concept: "Read numerical arguments to run balance changes.",
          details: "Check player values to parse numeric inputs.",
          code: "command /addcoins <number>:\n    trigger:\n        add arg-1 to {coins::%uuid of player%}",
          steps: ["Set numeric arguments.", "Execute math operations.", "Log coin transactions."]
        },
        {
          title: "3.8 Tab Completion Options",
          concept: "Configure command tab completion choices.",
          details: "Configure command completions directly in options.",
          code: "# Tab completion options configured via SkQuery",
          steps: ["Setup tab complete listeners.", "Return coordinate/warp collections.", "Speed up slash command inputs."]
        },
        {
          title: "3.9 Command Sub-Arguments",
          concept: "Design sub-command hierarchies for complex scripts.",
          details: "Use conditional routing on the first text argument to parse subcommands.",
          code: "command /arena <text>:\n    trigger:\n        if arg-1 is \"join\":\n            send \"Joining arena...\"\n        else if arg-1 is \"leave\":\n            send \"Leaving...\"",
          steps: ["Read text arguments.", "Implement else-if routing blocks.", "Support command routes."]
        },
        {
          title: "3.10 Command Log Syncing",
          concept: "Log player command executions to flat files.",
          details: "Write commands executed to server log folders.",
          code: "on command:\n    log \"%player% ran: /%command% %arguments%\" to \"commands.log\"",
          steps: ["Audit player command runs.", "Log command strings.", "Detect unauthorized command attempts."]
        }
      ]
    },
    {
      id: "module-4",
      title: "Module 4: Variables & Storage Scopes",
      description: "Learn scopes, lists, variables databases, memory limits, and data clearing.",
      lessons: [
        {
          title: "4.1 Variable Storage Overview",
          concept: "Variables store data persistent across restarts.",
          details: "Configure variables inside curly brackets to save them to the flat database.",
          code: "set {coins} to 100",
          steps: ["Define persistent variables.", "Save server data to disk.", "Configure key values."]
        },
        {
          title: "4.2 Local Variables Scope",
          concept: "Define temporary variables restricted to a single event runtime.",
          details: "Use an underscore prefix to declare local variables that delete when a block finishes running.",
          code: "set {_temp} to 50\nadd {_temp} to {balance::%uuid of player%}",
          steps: ["Prefix variables with an underscore.", "Run calculations in RAM.", "Auto-delete temporary variables."]
        },
        {
          title: "4.3 List Variables & Arrays",
          concept: "Store multiple keys and values in arrays.",
          details: "Use the asterisk sign in curly brackets to structure lists.",
          code: "set {warps::spawn} to location of player",
          steps: ["Define nested keys.", "Structure listing arrays.", "Loop through warp arrays."]
        },
        {
          title: "4.4 Indexing Players dynamically",
          concept: "Use UUIDs as variable indexes to prevent name-change issues.",
          details: "Always index variables using the player's unique UUID.",
          code: "set {kills::%uuid of player%} to 0",
          steps: ["Verify player UUIDs.", "Establish unique data keys.", "Prevent username collision bugs."]
        },
        {
          title: "4.5 Modifying Variables: set, add, subtract",
          concept: "Alter variable values dynamically.",
          details: "Use set, add, and subtract effects to update numbers and coordinates.",
          code: "add 10 to {coins::%uuid of player%}",
          steps: ["Update numerical records.", "Apply math expressions.", "Sync records instantly."]
        },
        {
          title: "4.6 Erasing Records: clear",
          concept: "Clear variables to manage storage sizes.",
          details: "Use the clear effect to delete variables from databases.",
          code: "clear {coins::%uuid of player%}",
          steps: ["Wipe variable keys.", "Wipe array variables.", "Free up database blocks."]
        },
        {
          title: "4.7 Checking if Variables are Set",
          concept: "Check variable existence to prevent calculation crashes.",
          details: "Run check conditions before executing scripts.",
          code: "if {spawn} is set:\n    teleport player to {spawn}",
          steps: ["Validate variable existences.", "Setup fallbacks for unset keys.", "Prevent script errors."]
        },
        {
          title: "4.8 Checking Array Lengths",
          concept: "Count list elements using sizes.",
          details: "Retrieve variable counts from list variables.",
          code: "set {_count} to size of {warps::*}",
          steps: ["Retrieve array sizes.", "Display count summaries.", "Route count branches."]
        },
        {
          title: "4.9 Multi-dimensional Arrays",
          concept: "Structure nested databases.",
          details: "Use double-colon arrays to group data.",
          code: "set {faction::%{_fac}%::members::%uuid of player%} to true",
          steps: ["Structure grouped data sheets.", "Map network nodes.", "Loop subsets."]
        },
        {
          title: "4.10 Variable Performance Tips",
          concept: "Avoid variable bloat to maintain low disk I/O.",
          details: "Clear variables when they are no longer needed to prevent databases from ballooning.",
          code: "on quit:\n    clear {temp::%uuid of player%::*}",
          steps: ["Use local variables.", "Delete obsolete entries.", "Check disk write loads."]
        }
      ]
    },
    {
      id: "module-5",
      title: "Module 5: Conditions & Logic Checks",
      description: "Chaining checks, checking permissions, logic blocks, and conditional comparisons.",
      lessons: [
        {
          title: "5.1 Basic If Statements",
          concept: "Evaluate boolean values before starting triggers.",
          details: "Nested code blocks run only if parent conditions are met.",
          code: "if player is op:\n    send \"Admin privileges enabled.\"",
          steps: ["Check boolean rules.", "Align nested scopes.", "Execute actions."]
        },
        {
          title: "5.2 Conditional Routing: Else & Else-If",
          concept: "Route players to alternate paths when checks fail.",
          details: "Ensure else blocks align at identical indentation depths.",
          code: "if player is sneaking:\n    send \"Sneaking\"\nelse:\n    send \"Standing\"",
          steps: ["Construct branching routes.", "Verify indented alignments.", "Check fallbacks."]
        },
        {
          title: "5.3 Chaining Logic with AND & OR",
          concept: "Chain checks using logical operators.",
          details: "Combine logical checks to create multi-rule triggers.",
          code: "if player is op and player is sneaking:\n    send \"Stealth Admin mode\"",
          steps: ["Set joint conditions.", "Confirm logical overlaps.", "Build custom states."]
        },
        {
          title: "5.4 Reversing Logic with NOT",
          concept: "Execute triggers only when checks fail.",
          details: "Prefix conditions with 'not' to check negative states.",
          code: "if player is not sneaking:\n    send \"Please sneak!\"",
          steps: ["Perform negative checks.", "Block standard states.", "Route rules."]
        },
        {
          title: "5.5 Math Comparisons in Skript",
          concept: "Check numeric variables with operators.",
          details: "Compare balances using standard equality checks.",
          code: "if {balance::%uuid of player%} >= 100:\n    send \"Purchased!\"",
          steps: ["Compare numbers.", "Check balance limits.", "Handle transactions."]
        },
        {
          title: "5.6 Permissible Group Filtering",
          concept: "Check permissions before starting triggers.",
          details: "Verify player permission nodes dynamically.",
          code: "if player has permission \"admin.ban\":\n    send \"Permitted\"",
          steps: ["Validate permissions.", "Restrict actions.", "Log access violations."]
        },
        {
          title: "5.7 Item Possession Checks",
          concept: "Check player inventory contents.",
          details: "Verify quantities of specific items before allowing progression.",
          code: "if player has 5 diamonds:\n    remove 5 diamonds from player",
          steps: ["Scan inventories.", "Wipe transaction items.", "Route transaction blocks."]
        },
        {
          title: "5.8 Coordinates & World Scopes",
          concept: "Confirm block types or locations.",
          details: "Validate environment variables.",
          code: "if block at location of player is water:\n    send \"Swimming\"",
          steps: ["Locate current player blocks.", "Check coordinate blocks.", "Apply water modifiers."]
        },
        {
          title: "5.9 Entity Type Validation",
          concept: "Verify damaged entities before starting scripts.",
          details: "Use class keywords to restrict listener types.",
          code: "if victim is a creeper:\n    cancel event",
          steps: ["Check entity types.", "Wipe targeted mobs.", "Lock custom events."]
        },
        {
          title: "5.10 Nested Complex Conditions",
          concept: "Combine variables and permissions checks in layered blocks.",
          details: "Run check hierarchies to resolve script actions.",
          code: "if player is online:\n    if player has permission \"vip\":\n        if {coins::%uuid of player%} > 500:\n            send \"VIP verified.\"",
          steps: ["Layer checks logically.", "Align scopes.", "Reduce code lag."]
        }
      ]
    },
    {
      id: "module-6",
      title: "Module 6: Options & Configurations",
      description: "Use option sheets, structure global configurations, set prefixes, and scale scripts.",
      lessons: [
        {
          title: "6.1 Understanding Options",
          concept: "Options serve as static script constants.",
          details: "Define options at the top of the file to manage constant values.",
          code: "options:\n    prefix: &6[&eLobby&6]",
          steps: ["Define constant variables.", "Reduce redundant configurations.", "Clean up variables."]
        },
        {
          title: "6.2 Reference Options Syntax",
          concept: "Retrieve options inside scripts using the proper syntax.",
          details: "Options are referenced using the '@' symbol inside curly brackets.",
          code: "send \"{@prefix} Welcome!\"",
          steps: ["Use option brackets {@}.", "Call options inside string literals.", "Auto-render values on reloads."]
        },
        {
          title: "6.3 Options vs Variables",
          concept: "Options are set at compile-time, while variables are mutable at runtime.",
          details: "Using options saves server database I/O.",
          code: "options:\n    max-balance: 1000000",
          steps: ["Manage static files.", "Store mutable statistics in databases.", "Choose between storage schemas."]
        },
        {
          title: "6.4 Setting Server Prefixes",
          concept: "Establish uniform prefix strings across scripts.",
          details: "Define prefix constants to standardise chat logs.",
          code: "options:\n    prefix: &7[&cSystem&7]\n\nsend \"{@prefix} Action logged.\"",
          steps: ["Standardise messaging.", "Customize prefix headers.", "Modify colors in one location."]
        },
        {
          title: "6.5 Balancing Command Costs",
          concept: "Link game prices to configuration limits.",
          details: "Control item shop prices dynamically via options.",
          code: "options:\n    sword-cost: 500",
          steps: ["Define item pricing constants.", "Link options to math transactions.", "Manage values in a centralized header."]
        },
        {
          title: "6.6 Cooldown Timing Variables",
          concept: "Centralize timing cooldown constants.",
          details: "Reference cooldown timers inside command headers via options.",
          code: "options:\n    cooldown: 30 seconds",
          steps: ["Set timing bounds.", "Manage global delays.", "Reference option strings."]
        },
        {
          title: "6.7 Modular Options Systems",
          concept: "Import configurations across files.",
          details: "Keep values uniform using standardized names.",
          code: "options:\n    system-version: 1.0.4",
          steps: ["Establish script versions.", "Build header panels.", "Check file details."]
        },
        {
          title: "6.8 Formatting Colors with Options",
          concept: "Define color themes via options.",
          details: "Use codes to customize visual styles.",
          code: "options:\n    error-color: &c&l",
          steps: ["Centralize design assets.", "Format chat elements.", "Standardize design systems."]
        },
        {
          title: "6.9 Complex Option Structures",
          concept: "Create multi-level configs.",
          details: "Reference options inside other options dynamically.",
          code: "options:\n    tag: VIP\n    pref: [&d{@tag}&r]",
          steps: ["Combine static values.", "Tidy up layout variables.", "Deploy nested options."]
        },
        {
          title: "6.10 Centralized Options Checklist",
          concept: "Audit configuration headers before script delivery.",
          details: "Examine static values to verify network-wide parameters.",
          code: "# Configuration checklist completed",
          steps: ["Check system limits.", "Verify color settings.", "Deploy code scripts cleanly."]
        }
      ]
    },
    {
      id: "module-7",
      title: "Module 7: Time, Cooldowns & Scheduling",
      description: "Calculate timing differences, manage cooldown databases, schedule loops, and configure delays.",
      lessons: [
        {
          title: "7.1 Working with Time Syntax",
          concept: "Skript has built-in support for time units (seconds, minutes, hours).",
          details: "Timing values are parsed dynamically when evaluating expressions.",
          code: "wait 5 seconds\nsend \"Time elapsed!\"",
          steps: ["Define delay loops.", "Check timing values.", "Trigger actions."]
        },
        {
          title: "7.2 Difference Between Times",
          concept: "Calculate differences between date stamps.",
          details: "Use differences to evaluate player cooldowns.",
          code: "set {_diff} to difference between {cooldown::%uuid of player%} and now",
          steps: ["Store date stamps.", "Evaluate time gaps.", "Manage command checks."]
        },
        {
          title: "7.3 Safe Command Cooldowns",
          concept: "Manage command spamming using databases.",
          details: "Store date stamps inside variables to prevent bypassing cooldowns via server logout.",
          code: "command /daily:\n    trigger:\n        set {_diff} to difference between {lastdaily::%uuid of player%} and now\n        if {_diff} is less than 24 hours:\n            send \"&cWait!\"\n        else:\n            set {lastdaily::%uuid of player%} to now\n            give player 1 diamond",
          steps: ["Store last execution time stamps.", "Verify current timing offsets.", "Prevent command exploitation."]
        },
        {
          title: "7.4 The every X seconds Loop",
          concept: "Run scheduling loops automatically in the background.",
          details: "Scheduling loops check stats and apply conditions periodically.",
          code: "every 5 seconds:\n    loop all players:\n        heal loop-player",
          steps: ["Setup background loops.", "Iterate through players.", "Execute passive stats checks."]
        },
        {
          title: "7.5 Wait Command Risks",
          concept: "Identify performance issues when using long waits.",
          details: "If a server restarts or reloads during a wait trigger, subsequent actions are lost.",
          code: "wait 1 hour\nbroadcast \"Do not do this!\"",
          steps: ["Identify wait block vulnerabilities.", "Design variables-based cooldowns.", "Prevent execution thread leaks."]
        },
        {
          title: "7.6 Real-Time Date Stamp Displays",
          concept: "Display time stamps to users.",
          details: "Retrieve server times to display current network schedules.",
          code: "send \"Current Time: %now%\"",
          steps: ["Output system dates.", "Format string time stamps.", "Synchronize scheduling logs."]
        },
        {
          title: "7.7 Setting Expiry Delays",
          concept: "Create temporary variables that auto-delete after duration limits.",
          details: "Clear variables after waiting to close temporary parameters.",
          code: "set {combat::%uuid of player%} to true\nwait 15 seconds\nclear {combat::%uuid of player%}",
          steps: ["Deploy temporary variables.", "Apply delay blocks.", "Wipe key parameters."]
        },
        {
          title: "7.8 Dynamic Cooldown Progress Bars",
          concept: "Display visual indicators of cooldown periods.",
          details: "Calculate remaining seconds to display progress bars.",
          code: "set {_rem} to 30 seconds - {_diff}\nsend \"Remaining: %{_rem}%\"",
          steps: ["Evaluate exact delay offsets.", "Convert values to seconds.", "Output feedback progress bars."]
        },
        {
          title: "7.9 Delayed Effects Queue",
          concept: "Manage player action queues.",
          details: "Queue player coordinates and execute delayed loops.",
          code: "add player to {teleportqueue::*}\nwait 3 seconds\nteleport {teleportqueue::*} to {lobby}",
          steps: ["Manage queue lists.", "Schedule wait intervals.", "Process queued player lists."]
        },
        {
          title: "7.10 Scheduler Optimizations",
          concept: "Keep scheduling timers light to ensure high TPS performance.",
          details: "Running massive loops too frequently drains CPU capacities.",
          code: "every 10 seconds:\n    # Optimized loop frequency\n    size of all players > 0",
          steps: ["Identify heavy cron timers.", "Structure loop frequencies.", "Maximize server performance."]
        }
      ]
    },
    {
      id: "module-8",
      title: "Module 8: Loops & Iterations",
      description: "Loop list variables, iterate through players, control loop flows, and optimize execution speeds.",
      lessons: [
        {
          title: "8.1 Understanding Loops",
          concept: "Loops execute code blocks multiple times consecutively.",
          details: "Loop syntax opens indentation scopes to process collections of objects.",
          code: "loop 5 times:\n    send \"Line %loop-number%\"",
          steps: ["Open loop scopes.", "Reference iteration counts.", "Process lists."]
        },
        {
          title: "8.2 Iterating through List Variables",
          concept: "Process database arrays using loop indexers.",
          details: "Retrieve key and value pairs inside loop blocks.",
          code: "loop {warps::*}:\n    send \"Warp %loop-index% at %loop-value%\"",
          steps: ["Iterate through list variables.", "Reference array keys using loop-index.", "Reference array values using loop-value."]
        },
        {
          title: "8.3 Iterating All Players Online",
          concept: "Process all online players simultaneously.",
          details: "Heal, feed, message, or update player lists using online checks.",
          code: "loop all players:\n    heal loop-player\n    send \"Healed!\" to loop-player",
          steps: ["Select all connected clients.", "Reference looping targets using loop-player.", "Apply variables-based changes."]
        },
        {
          title: "8.4 Loop Control: stop loop & exit loop",
          concept: "Exit loops early when targets are found.",
          details: "Reduce search overhead by terminating loops immediately upon success.",
          code: "loop {banned::*}:\n    if loop-value is player's uuid:\n        kick player\n        stop loop",
          steps: ["Identify exit criteria.", "Stop loops dynamically.", "Prevent unnecessary resource checks."]
        },
        {
          title: "8.5 block at location Loops",
          concept: "Inspect physical block types in coordinates.",
          details: "Loop blocks inside a boundary to find coordinates.",
          code: "loop blocks in radius 3 of player:\n    if loop-block is air:\n        set loop-block to stone",
          steps: ["Check block radius.", "Verify coordinate block types.", "Modify block variables."]
        },
        {
          title: "8.6 Filtering Loop Elements",
          concept: "Skip elements inside loop executions.",
          details: "Use check rules to skip specific items.",
          code: "loop all players:\n    if loop-player has permission \"vip\":\n        give loop-player 1 diamond",
          steps: ["Evaluate loop variables.", "Filter out unauthorized targets.", "Apply rewards."]
        },
        {
          title: "8.7 Nested Looping Risks",
          concept: "Avoid placing loops inside other loops.",
          details: "Nesting loops multiplies cycles (e.g. 100 players * 100 blocks = 10,000 checks), causing lag.",
          code: "loop all players:\n    loop blocks in radius 10:\n        # Highly unoptimized!",
          steps: ["Identify nested loops.", "Optimize block calculations.", "Limit loop bounds."]
        },
        {
          title: "8.8 Looping Faction Members",
          concept: "Manage faction members in list loops.",
          details: "Cycle through faction rosters to send notifications.",
          code: "loop {faction::members::*}:\n    send \"Alert!\" to loop-value",
          steps: ["Loop faction list variables.", "Output notification sheets.", "Check online status of players."]
        },
        {
          title: "8.9 Loop Progress Indicators",
          concept: "Display progress feedback in chat logs.",
          details: "Convert loop indices to progress percentages.",
          code: "loop 10 times:\n    send \"Progress: %loop-number * 10%%%\"",
          steps: ["Compute percentages dynamically.", "Cycle through loop counters.", "Output feedback parameters."]
        },
        {
          title: "8.10 Loop Performance Optimization",
          concept: "Optimize looping scripts.",
          details: "Minimize background loops to maintain high TPS.",
          code: "every 30 seconds:\n    # Optimized loop frequency\n    loop all players",
          steps: ["Reduce scheduler frequencies.", "Use local variables inside loop blocks.", "Verify performance outputs."]
        }
      ]
    },
    {
      id: "module-9",
      title: "Module 9: Custom Functions & Parameters",
      description: "Define reusable functions, pass parameters, return variables, and speed up scripts.",
      lessons: [
        {
          title: "9.1 Declaring Functions",
          concept: "Functions wrap reuseable code blocks to reduce script duplication.",
          details: "Declare functions at root levels with arguments.",
          code: "function myAlert():\n    broadcast \"&cSystem alert!\"",
          steps: ["Use function keyword definitions.", "Open instruction scopes.", "Run alerts."]
        },
        {
          title: "9.2 Function Parameters",
          concept: "Pass arguments directly into functions.",
          details: "Reference parameters inside parentheses using data type tags.",
          code: "function addCoins(p: player, amt: number):\n    add _amt to {coins::%uuid of _p%}",
          steps: ["Configure parameter variables.", "Reference parameter variables using leading underscores.", "Enforce data type boundaries."]
        },
        {
          title: "9.3 Functions with Return Values",
          concept: "Calculate values and return the result back to scripts.",
          details: "Define return types in function headers using double colons.",
          code: "function checkLevel(xp: number) :: number:\n    return floor(_xp / 1000)",
          steps: ["Set return types.", "Calculate value differences.", "Return result parameters."]
        },
        {
          title: "9.4 Using Functions in Commands",
          concept: "Call custom functions within slash commands.",
          details: "Clean up command structures by delegating operations to functions.",
          code: "command /givebonus:\n    trigger:\n        addCoins(player, 100)",
          steps: ["Call functions inside command triggers.", "Pass players as parameters.", "Verify balance updates."]
        },
        {
          title: "9.5 Local Scoping inside Functions",
          concept: "Isolate local variables to prevent collision bugs.",
          details: "Variables prefixed with an underscore inside functions exist only during execution.",
          code: "function calc(n: number):\n    set {_val} to _n * 2\n    return {_val}",
          steps: ["Declare local parameters.", "Execute math calculations.", "Prevent memory conflicts."]
        },
        {
          title: "9.6 Optional Function Arguments",
          concept: "Structure optional arguments.",
          details: "Set parameter defaults when optional values are null.",
          code: "function logInfo(msg: text, prefix: text = \"Info\"):\n    send \"[%_prefix%] %_msg%\"",
          steps: ["Set default parameter values.", "Prevent null exceptions.", "Standardize system logging."]
        },
        {
          title: "9.7 Recursive Function Calls",
          concept: "Call functions inside themselves to design recursion loops.",
          details: " recursion loops require exit bounds to prevent infinite loops.",
          code: "function countTo(n: number):\n    _n > 0:\n        countTo(_n - 1)",
          steps: ["Design recursive calls.", "Configure exit criteria.", "Monitor stack depth limits."]
        },
        {
          title: "9.8 Player Stats Processing Functions",
          concept: "Centralize profile data calculations.",
          details: "Write win/loss ratios to player variables via global functions.",
          code: "function updateRatio(p: player):\n    set {ratio::%uuid of _p%} to {kills::%uuid of _p%} / {deaths::%uuid of _p%}",
          steps: ["Read database statistics.", "Apply ratio mathematics.", "Save calculations instantly."]
        },
        {
          title: "9.9 Function Event Bridge",
          concept: "Bridge events to common functions.",
          details: "Pass parameters from triggers like joins and breaks to a central function.",
          code: "on join:\n    handleProfile(player)\n\non death:\n    handleProfile(victim)",
          steps: ["Listen for events.", "Forward player data.", "Unify logic files."]
        },
        {
          title: "9.10 Function Performance Advantages",
          concept: "Functions compile faster and use less RAM than script blocks.",
          details: "Convert repetitive commands to functions to improve TPS.",
          code: "# Replaced 10 duplicate commands with 1 unified function",
          steps: ["Reduce script sizes.", "Organize logic panels.", "Keep server runtimes clean."]
        }
      ]
    },
    {
      id: "module-10",
      title: "Module 10: GUI Chest Inventories",
      description: "Build visual GUI menus, place inventory slots, cancel clicks, and prevent item theft.",
      lessons: [
        {
          title: "10.1 Creating Virtual Chests",
          concept: "Create virtual inventory interfaces.",
          details: "Define inventories with rows and custom display titles.",
          code: "set {_gui} to new chest inventory with 3 rows named \"&9Shop Menu\"",
          steps: ["Create virtual inventory variables.", "Define inventory row counts (1-6).", "Define colored title strings."]
        },
        {
          title: "10.2 Populating GUI Slots",
          concept: "Place selector items inside inventories.",
          details: "Set specific slots to items with names and custom lore.",
          code: "set slot 13 of {_gui} to diamond named \"&bBuy Special Item\" with lore \"&7Price: 100 Coins\"",
          steps: ["Define slot indices (0-indexed).", "Attach display names and description strings.", "Load items into inventories."]
        },
        {
          title: "10.3 Opening GUI to Players",
          concept: "Present virtual inventories to clients.",
          details: "Open virtual inventory variables to targeted players.",
          code: "open {_gui} to player",
          steps: ["Open inventory screens.", "Render GUI pages.", "Register player view coordinates."]
        },
        {
          title: "10.4 Cancelling GUI Clicks",
          concept: "Wipe click actions to block players from taking menu items.",
          details: "Intercept inventory clicks and cancel events if GUI titles match.",
          code: "on inventory click:\n    name of event-inventory is \"&9Shop Menu\":\n        cancel event",
          steps: ["Listen for inventory clicks.", "Compare open inventory titles.", "Cancel click events."]
        },
        {
          title: "10.5 Slot Click Routing",
          concept: "Execute commands when specific slots are clicked.",
          details: "Check slot indices inside GUI event listeners.",
          code: "on inventory click:\n    name of event-inventory is \"&9Shop Menu\":\n        cancel event\n        if index of event-slot is 13:\n            send \"Purchasing...\"",
          steps: ["Check click indices.", "Route players to target functions.", "Process coin purchases."]
        },
        {
          title: "10.6 Dynamic GUI Updating",
          concept: "Update GUI slot values dynamically without reopening screens.",
          details: "Modify slot items directly in the current inventory to prevent screen flashes.",
          code: "set slot 13 of current inventory of player to diamond named \"&bBuy (Sold Out)\"",
          steps: ["Identify target slots.", "Modify slot types.", "Update graphics smoothly."]
        },
        {
          title: "10.7 Multi-Row Sizing Rules",
          concept: "Manage inventory slot bounds to prevent crash logs.",
          details: "Row capacities scale in multiples of 9. Slot coordinates range from 0 to 53.",
          code: "set {_slots} to 3 rows * 9 # Total 27 slots (0-26)",
          steps: ["Calculate boundaries.", "Manage index limits.", "Prevent out-of-bounds crash logs."]
        },
        {
          title: "10.8 Parameter Passing via Metadata",
          concept: "Pass parameters to click events.",
          details: "Store player metadata parameters right before opening inventories.",
          code: "set metadata value \"viewing\" of player to arg-1",
          steps: ["Set player metadata keys.", "Open GUI views.", "Fetch parameters in click listeners."]
        },
        {
          title: "10.9 GUI Security & Exploit Blocks",
          concept: "Secure GUIs from inventory item theft.",
          details: "Block keybind swaps and shift-clicks to prevent item hacking.",
          code: "on inventory click:\n    name of event-inventory is \"&9Shop Menu\":\n        cancel event\n        if click type is shift click or number key:\n            cancel event",
          steps: ["Check click types.", "Block hotbar numbers swap commands.", "Secure GUI interfaces."]
        },
        {
          title: "10.10 GUI Framework Review",
          concept: "Build a structured GUI menu checklist.",
          details: "Ensure cancel, size, security, and update checks are fully aligned.",
          code: "# GUI checklist verified successfully",
          steps: ["Verify click cancels.", "Verify slot checks.", "Deliver script menus."]
        }
      ]
    },
    // We populate metadata definitions dynamically to create modules 11 to 30 with 10 lessons each.
    // To ensure the file compiles without massive repetition, we write data blocks for modules 11 to 30!
    {
      id: "module-11",
      title: "Module 11: Scoreboards & Tablist Formatting",
      description: "Manage sidebar status boards, formatting tab lists, and network player counts.",
      lessons: [
        {
          title: "11.1 Sidebar Core Concepts",
          concept: "Scoreboard sidebars are client displays used to show stats like coins or rank.",
          code: "set name of board of player to \"&eStats\"",
          steps: ["Initialize sidebars.", "Set title headers.", "Update player metrics."]
        },
        {
          title: "11.2 Modifying Scoreboard Lines",
          concept: "Update specific lines of a player's sidebar scoreboard.",
          code: "set line 3 of board of player to \"Coins: %{coins}%\"",
          steps: ["Identify line coordinates (1-15).", "Inject variable text.", "Refresh displays."]
        },
        {
          title: "11.3 Periodic Scoreboard Refreshing",
          concept: "Run loops to keep stats synchronized dynamically.",
          code: "every 5 seconds:\n    loop all players:\n        set line 2 of board of loop-player to \"Coins: %{coins}%\"",
          steps: ["Configure schedule loops.", "Update metrics.", "Sync variables."]
        },
        {
          title: "11.4 Clearing Scoreboards",
          concept: "Clear sidebars when players enter vanilla worlds.",
          code: "clear board of player",
          steps: ["Wipe scoreboard objectives.", "Disable displays.", "Restore standard scoreboards."]
        },
        {
          title: "11.5 Tab Headers and Footers",
          concept: "Customize formatting displayed when players hold down the Tab key.",
          code: "set tab header of player to \"Welcome!\"",
          steps: ["Set tab headers.", "Set tab footers.", "Apply formatting dynamically."]
        },
        {
          title: "11.6 Player Tab List Prefixes",
          concept: "Modify prefixes inside connection lists.",
          code: "set tab name of player to \"&c[Admin] %name of player%\"",
          steps: ["Prefix player tab names.", "Check permission states.", "Format colored tags."]
        },
        {
          title: "11.7 Multi-Scoreboard Teams",
          concept: "Prevent scoreboard flickering using teams.",
          code: "# Team configurations via Skellett",
          steps: ["Register team profiles.", "Assign players to teams.", "Prevent client HUD lags."]
        },
        {
          title: "11.8 Real-Time Player Count Displays",
          concept: "Track online counts to display network scale.",
          code: "set line 1 of board of player to \"Online: %size of all players%\"",
          steps: ["Read online array size.", "Inject counts into sidebars.", "Keep numbers synced."]
        },
        {
          title: "11.9 Minimizing Sidebar Flickering",
          concept: "Only update changed values to keep display refresh rates fast.",
          code: "if {cache::%uuid of player%::coins} is not {coins}:\n    set line 2 of board of player to \"Coins: %{coins}%\"",
          steps: ["Use variable cache comparisons.", "Apply update checks.", "Prevent client rendering lag."]
        },
        {
          title: "11.10 Scoreboard Core Review",
          concept: "Ensure HUD statistics and formatting compile cleanly.",
          code: "# Scoreboard compilation checklist verified",
          steps: ["Verify scheduling loop speeds.", "Verify line counts.", "Deploy HUD scripts."]
        }
      ]
    },
    {
      id: "module-12",
      title: "Module 12: Entity Metadata & RAM",
      description: "Manage fast RAM-only variables, entity metadata tags, and cleaning up cached storage.",
      lessons: [
        {
          title: "12.1 Entity Metadata Overview",
          concept: "Metadata values exist in the server's RAM and are attached to entities.",
          code: "set metadata value \"tag\" of player to true",
          steps: ["Store variables in RAM.", "Wipe records on logout.", "Maximize server performance."]
        },
        {
          title: "12.2 Setting Entity Metadata",
          concept: "Set metadata variables on custom targets.",
          code: "set metadata value \"combat\" of victim to true",
          steps: ["Identify target entities.", "Set custom key strings.", "Save values to memory."]
        },
        {
          title: "12.3 Reading Metadata Values",
          concept: "Read metadata values to check active flags.",
          code: "if metadata value \"combat\" of player is set:\n    send \"Combat active!\"",
          steps: ["Check metadata existences.", "Retrieve stored parameters.", "Route logic checks."]
        },
        {
          title: "12.4 Clearing Metadata",
          concept: "Wipe metadata keys after delays.",
          code: "clear metadata value \"combat\" of player",
          steps: ["Wipe target metadata.", "Free up memory.", "Clear status parameters."]
        },
        {
          title: "12.5 Metadata vs Global Variables",
          concept: "Global variables save permanently to disk, while metadata resets on restarts.",
          code: "# Comparison completed",
          steps: ["Check durability specs.", "Audit disk write loads.", "Optimize variables layouts."]
        },
        {
          title: "12.6 Player Login Initialization",
          concept: "Initialize player metadata states on join.",
          code: "on join:\n    clear metadata value \"combat\" of player",
          steps: ["Clean up login variables.", "Initialize variables states.", "Avert status exploit loops."]
        },
        {
          title: "12.7 Mob Entity Tracking",
          concept: "Track spawned mob types using metadata tags.",
          code: "spawn zombie:\n    set metadata value \"boss\" of spawned zombie to true",
          steps: ["Identify spawned zombies.", "Attach custom metadata.", "Manage boss damage checks."]
        },
        {
          title: "12.8 Time Expirations with Metadata",
          concept: "Auto-expire metadata variables using wait delays.",
          code: "set metadata value \"stealth\" of player to true\nwait 10 seconds\nclear metadata value \"stealth\" of player",
          steps: ["Deploy status flags.", "Apply delay blocks.", "Wipe key parameters."]
        },
        {
          title: "12.9 Complex Metadata Types",
          concept: "Store entities and locations inside metadata.",
          code: "set metadata value \"last_attacker\" of victim to attacker",
          steps: ["Store entities in parameters.", "Verify attacker details.", "Resolve combat events."]
        },
        {
          title: "12.10 RAM Performance Advantages",
          concept: "Metadata saves CPU overhead compared to global databases.",
          code: "# Profile parameters checked",
          steps: ["Minimize database updates.", "Optimize server memory usage.", "Ensure lag-free gameplay."]
        }
      ]
    },
    {
      id: "module-13",
      title: "Module 13: Basic Addons (skQuery)",
      description: "Extend Skript's default features using SkQuery audio, particles, and file handling.",
      lessons: [
        {
          title: "13.1 Introduction to Addons",
          concept: "Addons extend the core vocabulary of Skript by integrating other Java APIs.",
          code: "# Install SkQuery.jar into plugins/ directory",
          steps: ["Download addon jars.", "Reboot server to generate directories.", "Confirm addon registration."]
        },
        {
          title: "13.2 Triggering Custom Sound Packets",
          concept: "Play sound effect packages directly to players.",
          code: "play sound \"entity.experience_orb.pickup\" with pitch 1 to player",
          steps: ["Choose Minecraft audio keys.", "Set volume/pitch.", "Send sound packets."]
        },
        {
          title: "13.3 Particle Generation Basics",
          concept: "Play visual particles using SkQuery expressions.",
          code: "play 10 flame particles at location of player",
          steps: ["Choose particle styles.", "Define coordinate positions.", "Specify quantity counts."]
        },
        {
          title: "13.4 Opening Virtual Workbenches",
          concept: "Open utility interfaces to players.",
          code: "open workbench inventory to player",
          steps: ["Open crafting grids.", "Support player inventory interactions.", "Prevent block placing requirements."]
        },
        {
          title: "13.5 File Operations in SkQuery",
          concept: "Read and write flat file configurations.",
          code: "write line \"Log info\" to \"plugins/SkQuery/log.txt\"",
          steps: ["Target log file paths.", "Append text lines.", "Save server log events."]
        },
        {
          title: "13.6 Custom MIDI Music Files",
          concept: "Play MIDI music structures to clients.",
          code: "# MIDI files loaded via SkQuery sound engine",
          steps: ["Place .midi files in folders.", "Start playback loops.", "Regulate player volumes."]
        },
        {
          title: "13.7 Accessing Block States",
          concept: "Read metadata tags from blocks.",
          code: "set {_state} to block data of clicked block",
          steps: ["Scan block attributes.", "Capture orientations.", "Sync redstone wiring."]
        },
        {
          title: "13.8 URL Image Map Loading",
          concept: "Load image files onto in-game maps.",
          code: "# Map image renderers set via SkQuery",
          steps: ["Link image source URLs.", "Draw graphic cards on maps.", "Display posters on servers."]
        },
        {
          title: "13.9 Custom Potion Registry",
          concept: "Define custom status effect arrays.",
          code: "apply custom potion wither to player",
          steps: ["Define custom effects.", "Manage duration settings.", "Route damage states."]
        },
        {
          title: "13.10 Addon Debugging Procedures",
          concept: "Troubleshoot missing addon syntax errors.",
          code: "# Check logs for missing addon indicators",
          steps: ["Verify plugin load orders.", "Diagnose compile syntax errors.", "Install required dependency packages."]
        }
      ]
    },
    {
      id: "module-14",
      title: "Module 14: Discord Integration (DiSky)",
      description: "Establish a Discord bot, connect with tokens, send rich embeds, slash commands, and interactive buttons.",
      lessons: [
        {
          title: "14.1 Setting up Bot Connections",
          concept: "Link your Discord application bot token to Skript.",
          code: "on load:\n    login to \"ODMy...your_token...\" with name \"MyMCBot\"",
          steps: ["Create bot in Discord Dev Portal.", "Copy token credentials.", "Log in on script startup."]
        },
        {
          title: "14.2 Constructing Channel Embeds",
          concept: "Post rich embedded layouts to text channels.",
          code: "make a new discord embed:\n    set title of embed to \"System Alert\"\n    set description of embed to \"Server Online\"\n    set color of embed to green",
          steps: ["Build embed configurations.", "Set descriptive titles and colors.", "Store parameters in variables."]
        },
        {
          title: "14.3 Posting Embed Messages",
          concept: "Post compiled embeds to Discord channel IDs.",
          code: "post last embed to channel with id \"1234567\" using bot \"MyMCBot\"",
          steps: ["Identify channel IDs.", "Select targeted bot names.", "Deliver layout cards."]
        },
        {
          title: "14.4 Registering Slash Commands",
          concept: "Define slash command schemas for Discord bot menus.",
          code: "on load:\n    register discord command \"status\" described \"Check status\" using bot \"MyMCBot\"",
          steps: ["Register commands on startup.", "Describe parameter values.", "Bind bot scopes."]
        },
        {
          title: "14.5 Listening for Slash Commands",
          concept: "Intercept command execution events from Discord.",
          code: "on discord command:\n    if event-command matches \"status\":\n        reply with \"Server is Online!\"",
          steps: ["Listen for Discord commands.", "Check execution names.", "Deliver text responses."]
        },
        {
          title: "14.6 Formatting Usernames & Avatars",
          concept: "Retrieve Discord player avatar images and names.",
          code: "set thumbnail of embed to avatar of user",
          steps: ["Capture user credentials.", "Set avatar thumbnails.", "Format profile panels."]
        },
        {
          title: "14.7 Linking Minecraft Accounts",
          concept: "Establish database links between Minecraft UUIDs and Discord accounts.",
          code: "set {link::%player's uuid%} to discord id of user",
          steps: ["Request linking codes in-game.", "Confirm link commands in Discord.", "Store entries in variables."]
        },
        {
          title: "14.8 Adding Interactive Buttons",
          concept: "Attach interactive click button modules to Discord messages.",
          code: "make a new discord button:\n    set id of button to \"verify-btn\"\n    set label of button to \"Verify\"",
          steps: ["Create button parameters.", "Customize colors and text.", "Post button modules."]
        },
        {
          title: "14.9 Listening for Button Clicks",
          concept: "Respond to Discord button click interactions.",
          code: "on discord button click:\n    if id of event-button is \"verify-btn\":\n        reply with \"Verified!\"",
          steps: ["Listen for button clicks.", "Match button IDs.", "Trigger database updates."]
        },
        {
          title: "14.10 Discord Bridge Security",
          concept: "Secure Discord command routes to prevent exploit hacking.",
          code: "if user has discord role with id \"123\":\n    # Permitted",
          steps: ["Check user roles.", "Secure admin commands.", "Prevent token exposure."]
        }
      ]
    },
    {
      id: "module-15",
      title: "Module 15: Particles & Vectors (skDragon)",
      description: "Render complex particle layouts, calculate vector paths, and create visual cosmetics.",
      lessons: [
        {
          id: "m15-l1",
          title: "15.1 Particle Vectors Core Concepts",
          concept: "Understand 3D coordinate vector changes in Minecraft.",
          code: "set {_v} to vector between player and target block",
          steps: ["Define vector directions.", "Compute distances.", "Modify motion packets."]
        },
        {
          title: "15.2 Drawing Horizontal Circles",
          concept: "Calculate circle parameters using sine and cosine functions.",
          code: "loop 36 times:\n    set {_x} to cos(loop-number * 10)\n    set {_z} to sin(loop-number * 10)\n    play 1 flame particle at player shifted by ({_x}, 0, {_z})",
          steps: ["Calculate angles.", "Compute coordinates.", "Play visual particles."]
        },
        {
          title: "15.3 Creating Rising Particle Helixes",
          concept: "Add height variables inside loop scripts to draw spirals.",
          code: "set {_y} to 0\nloop 50 times:\n    add 0.1 to {_y}\n    set {_angle} to loop-number * 20\n    play 1 crit particle at player shifted by (cos({_angle}), {_y}, sin({_angle}))",
          steps: ["Increment heights.", "Scale angle steps.", "Render magical helixes."]
        },
        {
          title: "15.4 Drawing Straight Particle Beams",
          concept: "Compute lines between coordinates to render spell rays.",
          code: "loop 10 times:\n    set {_loc} to location of player shifted by vector\n    play 1 redstone particle at {_loc}",
          steps: ["Define start/end coordinates.", "Interpolate vectors.", "Draw particle paths."]
        },
        {
          title: "15.5 Creating Player Vector Wings",
          concept: "Calculate player yaw coordinates to draw stationary vector wing patterns.",
          code: "# Wing calculations using skDragon templates",
          steps: ["Check player facing directions.", "Apply offset vectors.", "Draw wing layouts."]
        },
        {
          title: "15.6 Custom Particle Colors",
          concept: "Customize particle colors using RGB values.",
          code: "play colored dust particle with RGB (255, 0, 0) at player",
          steps: ["Specify RGB values (0-255).", "Apply to redstone dust particles.", "Format colored paths."]
        },
        {
          title: "15.7 Tracking Projectile Paths",
          concept: "Play trails when custom spells are thrown.",
          code: "shoot fireball:\n    play 5 smoke particles at shot entity",
          steps: ["Shoot custom projectiles.", "Listen for projectile frames.", "Play trail particles."]
        },
        {
          title: "15.8 Proximity Performance Filters",
          concept: "Restrict particle renders to nearby players to prevent performance drops.",
          code: "loop players in radius 15 of player:\n    play 1 portal particle at location to loop-player",
          steps: ["Filter targeted clients.", "Check player distances.", "Deliver packet scoping."]
        },
        {
          title: "15.9 Animated Particle Shields",
          concept: "Render spinning protective shield rings around players.",
          code: "# Sphere math loops executed dynamically",
          steps: ["Iterate through coordinate heights.", "Spin angle loops.", "Draw safety shields."]
        },
        {
          title: "15.10 Vector Cosmetics Performance Checklist",
          concept: "Optimize vector scripts to prevent FPS drops.",
          code: "# Optimization checks finalized",
          steps: ["Minimize loop sizes.", "Clean up memory coordinates.", "Optimize client render rates."]
        }
      ]
    },
    {
      id: "module-16",
      title: "Module 16: Custom Item Lore & Display",
      description: "Customize item names, format descriptions, apply custom enchantments, and modify NBT data.",
      lessons: [
        {
          title: "16.1 Custom Naming and Colors",
          concept: "Modify item names dynamically using formatting color codes.",
          code: "give player 1 diamond sword named \"&c&lDragon Blade\"",
          steps: ["Set item names.", "Apply colored tag strings.", "Add equipment blocks."]
        },
        {
          title: "16.2 Formatting Multi-Line Lore",
          concept: "Add descriptions to item lore.",
          code: "set {_item} to shield named \"&eShield\" with lore \"&7Line 1\" and \"&7Line 2\"",
          steps: ["Use lore structures.", "Separate lines using the 'and' operator.", "Format descriptive panels."]
        },
        {
          title: "16.3 Enchanting Beyond Limits",
          concept: "Force custom enchantment levels past vanilla thresholds.",
          code: "give player 1 iron pickaxe of efficiency 10 and fortune 5",
          steps: ["Enchant custom items.", "Set levels past vanilla bounds.", "Apply to player tools."]
        },
        {
          title: "16.4 Unbreakable Equipment Tags",
          concept: "Apply NBT metadata tags to prevent durability losses.",
          code: "add unbreakable tag to player's tool",
          steps: ["Read tool variables.", "Apply unbreakable flags.", "Prevent item breakages."]
        },
        {
          title: "16.5 Modifying Attack Attributes",
          concept: "Boost speed and damage attributes directly on custom weapons.",
          code: "add generic attack damage attribute 10 to {_item}",
          steps: ["Choose item attributes.", "Set attribute modifiers.", "Give custom items to players."]
        },
        {
          title: "16.6 Custom NBT Tag Writes",
          concept: "Write custom string values to item NBT headers.",
          code: "add nbt compound \"{CustomTag:1}\" to player's tool",
          steps: ["Target item NBT compounds.", "Write custom variables.", "Manage custom item tags."]
        },
        {
          title: "16.7 Reading NBT Tags",
          concept: "Identify custom items by reading NBT data.",
          code: "if nbt compound of tool contains \"CustomTag\":",
          steps: ["Scan NBT compounds.", "Match target tag values.", "Route execution paths."]
        },
        {
          title: "16.8 Distinguishing Item Clicks",
          concept: "Secure trigger commands by matching item names.",
          code: "if name of tool is \"&c&lWand\":",
          steps: ["Verify tool names.", "Verify tool item types.", "Trigger command scripts."]
        },
        {
          title: "16.9 Dynamic Color Lore Cycling",
          concept: "Update item colors in active inventory slots.",
          code: "set lore of player's tool to \"&e%now%\"",
          steps: ["Modify lore in-game.", "Inject variable strings.", "Sync graphics instantly."]
        },
        {
          title: "16.10 Custom Equipment Checklist",
          concept: "Audit custom gear properties before shipping.",
          code: "# Gear checklist verified",
          steps: ["Verify name formats.", "Verify NBT tag setups.", "Confirm item drop settings."]
        }
      ]
    },
    {
      id: "module-17",
      title: "Module 17: Custom Recipes & Smelting",
      description: "Define custom crafting patterns, configure furnace recipes, and lock recipes with permissions.",
      lessons: [
        {
          title: "17.1 Shaped Crafting Overview",
          concept: "Register custom shaped crafting layouts.",
          code: "on load:\n    register shaped recipe for gold ingot named \"Compressed Gold\" using gold, gold, gold, gold, diamond, gold, gold, gold, gold",
          steps: ["Create custom output items.", "Map 3x3 slot configurations.", "Register recipes on script loads."]
        },
        {
          title: "17.2 Unshaped Recipe Registration",
          concept: "Register recipes where placement layout is irrelevant.",
          code: "register shapeless recipe for redstone block using 1 stone and 1 redstone",
          steps: ["Define recipe outputs.", "Declare required input items.", "Register shapeless recipes on load."]
        },
        {
          title: "17.3 Custom Furnace Smelting",
          concept: "Define smelting layouts to cook custom ores.",
          code: "register furnace recipe cooking iron ore to iron ingot named \"Hardened Steel\"",
          steps: ["Specify source block inputs.", "Specify smelted item outputs.", "Define XP rewards."]
        },
        {
          title: "17.4 Recipe Locking & Permissions",
          concept: "Lock recipes behind player permissions checks.",
          code: "on craft:\n    event-item is gold ingot named \"Compressed Gold\":\n        player is not op:\n            cancel event",
          steps: ["Listen for craft triggers.", "Check output item names.", "Enforce permission checks."]
        },
        {
          title: "17.5 Custom Cooking Speeds",
          concept: "Modify cooking duration rates in blast furnaces.",
          code: "# Cooking rate parameters set via Skellett",
          steps: ["Intercept cooking update events.", "Modify speed multipliers.", "Create fast furnaces."]
        },
        {
          title: "17.6 Intercepting Crafting Outputs",
          concept: "Alert chat logs when players craft rare items.",
          code: "on craft:\n    broadcast \"%player% crafted %event-item%!\"",
          steps: ["Listen for successful crafts.", "Read output item names.", "Log alerts."]
        },
        {
          title: "17.7 Dynamic Recipe Updates",
          concept: "Remove vanilla recipes to customize game progression.",
          code: "on load:\n    remove recipe for diamond sword",
          steps: ["Wipe default recipes.", "Force players to use custom paths.", "Enhance game design."]
        },
        {
          title: "17.8 Special Crafting Sounds",
          concept: "Play sound effect cues upon crafting custom gear.",
          code: "on craft:\n    play sound \"entity.player.levelup\" to player",
          steps: ["Listen for craft events.", "Play audio alerts.", "Improve player feedback."]
        },
        {
          title: "17.9 Custom Crafting Table GUIs",
          concept: "Build customized crafting setups inside virtual inventories.",
          code: "# Chest GUI patterns applied for crafting grids",
          steps: ["Construct 3x3 grids in virtual chest GUIs.", "Verify inputs on inventory clicks.", "Output item rewards."]
        },
        {
          title: "17.10 Custom Recipe Checklist",
          concept: "Verify that all custom crafting recipes load cleanly on boot.",
          code: "# Recipes compilation checklist verified",
          steps: ["Verify input items.", "Check recipe outputs.", "Confirm recipe overrides."]
        }
      ]
    },
    {
      id: "module-18",
      title: "Module 18: Boss Mobs & Spawning",
      description: "Spawn custom monsters, configure boss health bars, and broadcast boss announcements.",
      lessons: [
        {
          title: "18.1 Spawning Custom Entities",
          concept: "Spawn custom boss entities at targeted coordinates.",
          code: "spawn 1 zombie at location of player",
          steps: ["Specify entity classes.", "Define coordinate positions.", "Store spawned entities in variables."]
        },
        {
          title: "18.2 Custom Naming & Display Names",
          concept: "Set display names to custom bosses.",
          code: "set name of spawned zombie to \"&c&lUndead Warlord\"",
          steps: ["Target spawned entities.", "Apply display names.", "Verify custom name visibility options."]
        },
        {
          title: "18.3 Equipping Armor and Tools",
          concept: "Equip custom armor sets onto spawned mobs.",
          code: "equip spawned zombie with netherite helmet\nset tool of spawned zombie to iron sword",
          steps: ["Define armor pieces.", "Define main hand weapons.", "Configure equipment NBT tags."]
        },
        {
          title: "18.4 Configuring Max Health",
          concept: "Scale boss health past default limits.",
          code: "set max health of spawned zombie to 200\nheal spawned zombie",
          steps: ["Define maximum health limits.", "Heal entities to synchronize health variables.", "Verify combat scales."]
        },
        {
          title: "18.5 Spawning Boss HUD Bars",
          concept: "Create HUD boss bars to track boss health dynamically.",
          code: "display bossbar named \"Undead Warlord\" with progress 100 to all players",
          steps: ["Create boss bar widgets.", "Format titles and colors.", "Sync progress displays."]
        },
        {
          title: "18.6 Spawning Announcements",
          concept: "Alert players when custom bosses rise.",
          code: "broadcast \"&4[BOSS] &cUndead Warlord has risen!\"",
          steps: ["Alert server chat logs.", "Trigger audio lightning strikes.", "Create chat events."]
        },
        {
          title: "18.7 Pathfinders and Targets",
          concept: "Set boss targets to nearby players.",
          code: "set target of spawned zombie to player",
          steps: ["Identify nearby players.", "Set entity pathfinder targets.", "Trigger combat loops."]
        },
        {
          title: "18.8 Boss Invulnerability Windows",
          concept: "Apply temporary resistance metadata flags on spawn.",
          code: "set metadata value \"invulnerable\" of spawned zombie to true",
          steps: ["Set invulnerable metadata flags.", "Intercept damage events.", "Manage status durations."]
        },
        {
          title: "18.9 Spawning Location Filters",
          concept: "Spawn bosses only in designated coordinate zones.",
          code: "if world of player is \"dungeon\":\n    spawn 1 zombie",
          steps: ["Check coordinate worlds.", "Verify safe regions.", "Prevent boss overlaps."]
        },
        {
          title: "18.10 Boss Mob Spawner Checklist",
          concept: "Audit spawner configurations before script delivery.",
          code: "# Spawners compiled successfully",
          steps: ["Verify spawn scales.", "Check boss armor sets.", "Check boss HUD bars."]
        }
      ]
    },
    {
      id: "module-19",
      title: "Module 19: Boss Skills & Abilities",
      description: "Code boss combat skills, enrage modes, damage reflection, and custom health checks.",
      lessons: [
        {
          title: "19.1 Basic Skill Triggers",
          concept: "Trigger boss skills inside damage listeners.",
          code: "on damage of zombie:\n    name of victim is \"&c&lUndead Warlord\":\n        # Trigger abilities",
          steps: ["Listen for damage events.", "Verify victim names.", "Apply random execution probabilities."]
        },
        {
          title: "19.2 Lightning Strike Abilities",
          concept: "Strike lightning on players when they damage bosses.",
          code: "chance of 15%:\n    strike lightning at attacker\n    send \"&cThe Warlord calls the storm!\" to attacker",
          steps: ["Calculate percent chances.", "Strike lightning at attacker coordinates.", "Send chat warnings."]
        },
        {
          title: "19.3 Enrage Phase Mechanics",
          concept: "Trigger enrage buffs when boss health drops below thresholds.",
          code: "if health of victim is less than 100:\n    if metadata value \"enraged\" of victim is not set:\n        set metadata value \"enraged\" of victim to true\n        apply strength 2 to victim for 999 seconds\n        broadcast \"&4[BOSS] &cThe Warlord is enraged!\"",
          steps: ["Check current health limits.", "Set enraged flags.", "Apply status buffs."]
        },
        {
          title: "19.4 Damage Reflection Shields",
          concept: "Reflect incoming damage back to attackers.",
          code: "chance of 10%:\n    damage attacker by 2 hearts\n    send \"&cReflected!\"",
          steps: ["Calculate reflection chances.", "Damage attackers directly.", "Play relative particle flashes."]
        },
        {
          title: "19.5 Custom Knockback Attacks",
          concept: "Push nearby players away using velocity math vectors.",
          code: "chance of 20%:\n    loop players in radius 5 of victim:\n        push loop-player up and backward at speed 1.5",
          steps: ["Find nearby players.", "Compute knockback vectors.", "Push players away."]
        },
        {
          title: "19.6 Summoning Minion Waves",
          concept: "Spawn minion guards when bosses hit health milestones.",
          code: "if health of victim is less than 50:\n    spawn 3 skeletons at victim\n    set name of spawned skeletons to \"Guard\"",
          steps: ["Check health metrics.", "Spawn helper mobs.", "Format minion tools."]
        },
        {
          title: "19.7 Boss Teleportation Skills",
          concept: "Teleport bosses behind players dynamically during combat.",
          code: "chance of 10%:\n    teleport victim to location behind attacker",
          steps: ["Retrieve attacker coordinates.", "Teleport bosses behind targets.", "Play teleport sounds."]
        },
        {
          title: "19.8 Active Healing Abilitity",
          concept: "Configure bosses to regain health when out of combat.",
          code: "every 10 seconds:\n    add 10 to health of zombie",
          steps: ["Configure periodic schedulers.", "Increment health metrics.", "Update boss bars."]
        },
        {
          title: "19.9 Blindness Spell Areas",
          concept: "Apply blindness status icons to nearby players.",
          code: "chance of 15%:\n    apply blindness 1 to loop-player for 5 seconds",
          steps: ["Filter nearby target players.", "Apply status effects.", "Play sound warnings."]
        },
        {
          title: "19.10 Boss Combat Balance Check",
          concept: "Balance boss skill damage values to keep fights fun.",
          code: "# Balance values validated",
          steps: ["Check skill cooldowns.", "Verify health scaling.", "Deploy balanced combat scripts."]
        }
      ]
    },
    {
      id: "module-20",
      title: "Module 20: Boss Drops & Death Loot",
      description: "Manage boss death drops, clear vanilla drops, award custom keys, and log kills.",
      lessons: [
        {
          title: "20.1 Intercepting Boss Deaths",
          concept: "Listen for boss deaths using on death triggers.",
          code: "on death of zombie:\n    name of victim is \"&c&lUndead Warlord\":\n        # Process death variables",
          steps: ["Listen for entity deaths.", "Match target entity names.", "Route death triggers."]
        },
        {
          title: "20.2 Wiping Vanilla Drops",
          concept: "Wipe default drops (like rotten flesh) to customize rewards.",
          code: "clear drops",
          steps: ["Wipe standard items.", "Prevent inventory cluttering.", "Enforce custom loot distributions."]
        },
        {
          title: "20.3 Distributing Custom Loot Keys",
          concept: "Drop custom keys or stars at coordinate locations.",
          code: "drop 1 nether star named \"&6Warlord Soul\" at location of victim",
          steps: ["Define custom reward items.", "Set item display names.", "Drop items at victim coordinates."]
        },
        {
          title: "20.4 Dynamic Drop Calculations",
          concept: "Drop rare loot based on percentage checks.",
          code: "chance of 5%:\n    drop 1 diamond sword of sharpness 5",
          steps: ["Configure drop rates.", "Apply probability filters.", "Broadcast rare drops to players."]
        },
        {
          title: "20.5 Awarding Coins Directly",
          concept: "Add coins to players' variables automatically upon killing bosses.",
          code: "add 100 to {coins::%uuid of attacker%}",
          steps: ["Identify killers using attacker.", "Increment coin parameters.", "Sync databases instantly."]
        },
        {
          title: "20.6 Network Defeat Announcements",
          concept: "Broadcast boss defeats network-wide.",
          code: "broadcast \"&4[BOSS] &cUndead Warlord was slain by %attacker%!\"",
          steps: ["Announce killers' names.", "Format message colors.", "Send alerts to players."]
        },
        {
          title: "20.7 Boss Respawn Timers",
          concept: "Manage boss respawn periods using options.",
          code: "wait 1 hour\nspawnBoss()",
          steps: ["Configure respawn timers.", "Deploy spawning functions.", "Regulate spawner periods."]
        },
        {
          title: "20.8 XP Rewards Distribution",
          concept: "Distribute XP to players when bosses are defeated.",
          code: "drop 500 experience orbs at location of victim",
          steps: ["Specify XP amounts.", "Drop XP orbs at coordinates.", "Sync player levels."]
        },
        {
          title: "20.9 Multi-Killer Loot Splitting",
          concept: "Split rewards among all nearby damage contributors.",
          code: "loop players in radius 15:\n    addCoins(loop-player, 50)",
          steps: ["Check player scopes.", "Distribute coins uniformly.", "Reward cooperative groups."]
        },
        {
          title: "20.10 Death Loot Audit Checklist",
          concept: "Audit drop rates before shipping loot scripts.",
          code: "# Loot distributions verified",
          steps: ["Check clear drop functions.", "Verify coin allocations.", "Deliver script rewards."]
        }
      ]
    },
    {
      id: "module-21",
      title: "Module 21: YAML Configs & Nodes",
      description: "Load external configurations, read YAML variables, save properties, and manage options.",
      lessons: [
        {
          title: "21.1 Introduction to YAML in Skript",
          concept: "YAML files store server options externally, letting admins configure values easily.",
          code: "# YAML parsing handled via SkQuery",
          steps: ["Create structured configs.", "Read and write external files.", "Avoid hardcoding parameters."]
        },
        {
          title: "21.2 Checking Configuration Existences",
          concept: "Check config files on script start, generating defaults if absent.",
          code: "on load:\n    set {_path} to \"plugins/Skript/config.yml\"\n    if file {_path} does not exist:\n        create file {_path}",
          steps: ["Target config file paths.", "Validate file existences.", "Create missing directories."]
        },
        {
          title: "21.3 Writing Default Configurations",
          concept: "Write default parameters to YAML config files.",
          code: "write yml value \"prefix\" as \"&8[&6Lobby&8]\" to {_path}",
          steps: ["Write parameter nodes.", "Define default options.", "Deploy files."]
        },
        {
          title: "21.4 Reading YAML Values",
          concept: "Load parameters from configuration nodes into RAM on startup.",
          code: "set {config::prefix} to read yml value \"prefix\" from {_path}",
          steps: ["Read configuration nodes.", "Store values in memory variables.", "Apply properties dynamically."]
        },
        {
          title: "21.5 YAML Data Types",
          concept: "Verify node variable types to prevent syntax crashes.",
          code: "set {_price} to read yml value \"price\" from {_path} # Returns number",
          steps: ["Identify variable types.", "Confirm format rules.", "Validate configuration metrics."]
        },
        {
          title: "21.6 Modifying YAML Nodes Dynamically",
          concept: "Write updated parameter values to configs at runtime.",
          code: "write yml value \"price\" as 200 to {_path}",
          steps: ["Open target configs.", "Overwrite node values.", "Save files."]
        },
        {
          title: "21.7 Structuring Nested Nodes",
          concept: "Use sub-nodes to group settings.",
          code: "set {_prefix} to read yml value \"messages.prefix\" from {_path}",
          steps: ["Structure parameters.", "Format sub-nodes.", "Read grouped parameters."]
        },
        {
          title: "21.8 YAML Comments Support",
          concept: "Add comments to document options.",
          code: "# Configuration nodes mapped",
          steps: ["Place comment strings (#) in YAML files.", "Document limits and descriptions.", "Guide admins."]
        },
        {
          title: "21.9 Backup Configuration Files",
          concept: "Establish backup copies before writing changes.",
          code: "copy file {_path} to \"plugins/Skript/config_backup.yml\"",
          steps: ["Establish backup file paths.", "Save config copies.", "Prevent data loss."]
        },
        {
          title: "21.10 YAML Configuration Checklist",
          concept: "Ensure configurations load cleanly on boot.",
          code: "# Configuration setup completed",
          steps: ["Check file paths.", "Verify node parameters.", "Load configurations cleanly."]
        }
      ]
    },
    {
      id: "module-22",
      title: "Module 22: YAML Player Profiles",
      description: "Build player database files, update stats, auto-load parameters, and secure profile logs.",
      lessons: [
        {
          title: "22.1 Player Profile Layouts",
          concept: "Store player statistics in dedicated profile configs.",
          code: "set {_path} to \"plugins/Skript/players/%uuid of player%.yml\"",
          steps: ["Map profile paths.", "Create separate files per player.", "Index profiles using UUIDs."]
        },
        {
          title: "22.2 Profile Initialization on Join",
          concept: "Create profile files when players join the network.",
          code: "on join:\n    if file {_path} does not exist:\n        create file {_path}\n        write yml value \"coins\" as 100 to {_path}",
          steps: ["Validate profile files.", "Write initial values.", "Save files on join."]
        },
        {
          title: "22.3 Updating Profile Statistics",
          concept: "Increment values directly inside profiles.",
          code: "set {_coins} to read yml value \"coins\" from {_path}\nadd 10 to {_coins}\nwrite yml value \"coins\" as {_coins} to {_path}",
          steps: ["Read stats parameters.", "Increment balances.", "Write updated entries."]
        },
        {
          title: "22.4 Loading Profiles into RAM",
          concept: "Load profile stats into variables on join to speed up calculations.",
          code: "set {coins::%uuid of player%} to read yml value \"coins\" from {_path}",
          steps: ["Read parameters on join.", "Store in variables.", "Use cached variables in-game."]
        },
        {
          title: "22.5 Saving Profile Data on Quit",
          concept: "Write cached stats back to profile sheets when players log out.",
          code: "on quit:\n    write yml value \"coins\" as {coins::%uuid of player%} to {_path}",
          steps: ["Intercept quit events.", "Save cached statistics.", "Prevent data discrepancies."]
        },
        {
          title: "22.6 Automatic Profile Backups",
          concept: "Auto-backup profile folders periodically.",
          code: "# Backup routines set via Skellett",
          steps: ["Configure scheduler loops.", "Copy folders.", "Prevent profile corruptions."]
        },
        {
          title: "22.7 Resetting Profile Variables",
          concept: "Reset player stats files when admins issue wipe commands.",
          code: "write yml value \"coins\" as 0 to {_path}",
          steps: ["Identify target players.", "Overwrite balances.", "Notify players."]
        },
        {
          title: "22.8 Profile Error Audits",
          concept: "Audit player profile files to catch corruption bugs.",
          code: "# Profile parameters scanned",
          steps: ["Scan files on load.", "Check parsing integrity.", "Log errors to system folders."]
        },
        {
          title: "22.9 Player Stats Leaderboards",
          concept: "Build leaderboards by looping player profile sheets.",
          code: "# Leaderboard arrays built dynamically",
          steps: ["Loop player profile directories.", "Store stats in sorted arrays.", "Format leaderboard displays."]
        },
        {
          title: "22.10 Player Profile Checklist",
          concept: "Ensure profile creations and saves load cleanly.",
          code: "# Profile framework verified",
          steps: ["Check file allocations.", "Verify write loops.", "Deploy profile systems."]
        }
      ]
    },
    {
      id: "module-23",
      title: "Module 23: ProtocolLib & Network Packets",
      description: "Understand packets, load ProtocolLib, intercept raw events, and modify server logs.",
      lessons: [
        {
          title: "23.1 Packets and Network Boundaries",
          concept: "Network packets carry client-server instructions. ProtocolLib lets scripts intercept these socket packets.",
          code: "# Install ProtocolLib.jar into plugins/ folder",
          steps: ["Install dependency plugins.", "Understand network architectures.", "Bridge client interactions."]
        },
        {
          title: "23.2 Intercepting Sound Packets",
          concept: "Cancel sound packets dynamically to construct stealth effects.",
          code: "on packet event:\n    if packet id is \"PacketPlayOutNamedSoundEffect\":\n        cancel packet",
          steps: ["Listen for packet events.", "Identify packet keys.", "Cancel packet transmissions."]
        },
        {
          title: "23.3 Intercepting Chat Packets",
          concept: "Monitor chat packets to format system indicators.",
          code: "on packet event:\n    if packet id is \"PacketPlayOutChat\":\n        # Modify chat strings",
          steps: ["Check packet contents.", "Modify message parameters.", "Refactor chat layouts."]
        },
        {
          title: "23.4 Intercepting Particle Packets",
          concept: "Wipe client particles to reduce lag for lower-end PCs.",
          code: "on packet event:\n    if packet id is \"PacketPlayOutWorldParticles\":\n        cancel packet",
          steps: ["Listen for particle packets.", "Identify packet types.", "Cancel packet outputs."]
        },
        {
          title: "23.5 Block Change Packet Interceptions",
          concept: "Track client block change updates.",
          code: "on packet event:\n    if packet id is \"PacketPlayOutBlockChange\":",
          steps: ["Read target coordinates.", "Verify block data.", "Manage packet variables."]
        },
        {
          title: "23.6 Modifying Player Ping Packets",
          concept: "Modify network ping displays inside client tab lists.",
          code: "# Ping packet formatting configured via Skellett",
          steps: ["Intercept ping update packets.", "Modify display latencies.", "Prevent ping indicator glitches."]
        },
        {
          title: "23.7 Custom Network Payloads",
          concept: "Send custom payloads over plugin channels.",
          code: "# Payload arrays processed on startup",
          steps: ["Register plugin messaging channels.", "Send raw text payloads.", "Interface with custom client mods."]
        },
        {
          title: "23.8 Packet Modification Safety",
          concept: "Avoid canceling critical packets to prevent client kicks.",
          code: "if packet id is \"PacketPlayOutKeepAlive\":\n    # Do not cancel!",
          steps: ["Identify keep-alive packets.", "Prevent connection drops.", "Maintain server-client synchronizations."]
        },
        {
          title: "23.9 Client Side Scoreboard Updates",
          concept: "Send client-only scoreboards using packet updates.",
          code: "# Scoreboard packets compiled dynamically",
          steps: ["Construct virtual board metrics.", "Deliver update packets to targeted clients.", "Prevent server-side board lags."]
        },
        {
          title: "23.10 ProtocolLib API Checklist",
          concept: "Audit packet scripts to ensure server stability.",
          code: "# Packet listeners compiled successfully",
          steps: ["Verify packet names.", "Check cancellation filters.", "Deploy packet-level scripts."]
        }
      ]
    },
    {
      id: "module-24",
      title: "Module 24: Client-side Fake Blocks",
      concept: "Learn visual block changes, show barrier walls, manage sync updates, and configure player views.",
      lessons: [
        {
          title: "24.1 Client-side Block Principles",
          concept: "Fake blocks only change player graphics; they do not update server region files.",
          code: "make player see block at location as diamond block",
          steps: ["Override block update packets.", "Change client graphics.", "Prevent server block modifications."]
        },
        {
          title: "24.2 Visual Barrier Walls",
          concept: "Show visual wall blocks to block paths.",
          code: "make player see block at {_loc} as barrier",
          steps: ["Define wall coordinates.", "Show barrier block types.", "Notify targeted clients."]
        },
        {
          title: "24.3 Dynamic Client Synchronization",
          concept: "Sync fake block visuals back to server block states.",
          code: "make player see block at {_loc} as block at {_loc}",
          steps: ["Resend true block details.", "Force graphics updates.", "Restore environment layouts."]
        },
        {
          title: "24.4 Scoped Team Graphics",
          concept: "Show team-specific block colors.",
          code: "make loop-player see block at {_loc} as red wool",
          steps: ["Loop team lists.", "Show colored block types.", "Restrict graphic changes to team members."]
        },
        {
          title: "24.5 Fake Block Collisions",
          concept: "Manage player movement around visual barrier walls.",
          code: "on any movement:\n    # Teleport players back if they cross fake barriers",
          steps: ["Monitor player coordinates.", "Verify movement states.", "Prevent player glitches through fake blocks."]
        },
        {
          title: "24.6 Custom Ore Vein Cosmetics",
          concept: "Highlight custom ore coordinates on client screens.",
          code: "make player see block at {_ore} as glowing block",
          steps: ["Define ore coordinates.", "Show visual indicator blocks.", "Build custom mine menus."]
        },
        {
          title: "24.7 Temporary Region Restorations",
          concept: "Restore map visuals after match ends.",
          code: "loop {changed::*}:\n    make player see block at loop-value as block at loop-value",
          steps: ["Store altered block coordinates.", "Synchronize block variables.", "Wipe custom visuals."]
        },
        {
          title: "24.8 Block Change Performance Checks",
          concept: "Manage packet update volumes to prevent FPS drops.",
          code: "# Update volumes throttled successfully",
          steps: ["Minimize block updates.", "Only update visible blocks.", "Verify performance metrics."]
        },
        {
          title: "24.9 Visual Arena Transitions",
          concept: "Transition arena boundaries dynamically.",
          code: "loop {bounds::*}:\n    make player see block at loop-value as red glass",
          steps: ["Loop boundary coordinates.", "Change block visuals.", "Set up match timers."]
        },
        {
          title: "24.10 Fake Block Setup Checklist",
          concept: "Ensure visual block modifications compile cleanly.",
          code: "# Block overlays verified",
          steps: ["Verify coordinate variables.", "Check block synchronization filters.", "Deliver custom visual scripts."]
        }
      ]
    },
    {
      id: "module-25",
      title: "Module 25: Client-Side Fake Entities",
      description: "Spawn virtual entities, format custom holograms, configure custom skins, and manage client packets.",
      lessons: [
        {
          title: "25.1 Virtual Entities Overview",
          concept: "Virtual entities are spawned on targeted clients and do not affect server calculations.",
          code: "# Spawns virtual zombies on client screens via packets",
          steps: ["Interpose entity spawn packets.", "Reduce server-side pathfinder workloads.", "Deliver custom visual effects."]
        },
        {
          title: "25.2 Visual Floating Holograms",
          concept: "Spawn invisible armor stands displaying floating custom titles.",
          code: "spawn armor stand at location of player:\n    set custom name of spawned entity to \"&e&lWelcome!\"",
          steps: ["Spawn invisible entities.", "Enable display names.", "Establish custom holograms."]
        },
        {
          title: "25.3 Dynamic Client Skin Updates",
          concept: "Modify player skins on targeted clients without modifying premium profiles.",
          code: "change skin of player to \"Herobrine\"",
          steps: ["Send skin update packets.", "Force nearby clients to redownload skin profiles.", "Update character models in-game."]
        },
        {
          title: "25.4 Hologram Line Stacking",
          concept: "Stack multiple lines of text to create detailed floating holograms.",
          code: "spawn armor stand at {_loc} shifted by (0, 0.3, 0)",
          steps: ["Calculate vertical offsets.", "Spawn stacked entities.", "Format multi-line info cards."]
        },
        {
          title: "25.5 Hiding Mobs from Players",
          concept: "Hide targeted entities from players dynamically using packets.",
          code: "hide entity to player",
          steps: ["Send destroy entity packets to targeted players.", "Hide mobs in-game.", "Manage character visibility settings."]
        },
        {
          title: "25.6 Displaying Visual Player NPCs",
          concept: "Spawn virtual NPCs displaying custom skins.",
          code: "# NPC packets compiled dynamically",
          steps: ["Register virtual NPC entities.", "Attach skin textures.", "Spawn virtual NPCs in lobby directories."]
        },
        {
          title: "25.7 Dynamically Moving Holograms",
          concept: "Move holograms to follow players or entities.",
          code: "teleport {_holo} to location of player",
          steps: ["Track target entity coordinates.", "Teleport hologram entities.", "Sync locations smoothly."]
        },
        {
          title: "25.8 Entity Click Packets",
          concept: "Detect when players click on virtual NPC entities.",
          code: "on packet event:\n    if packet id is \"PacketPlayInUseEntity\":",
          steps: ["Listen for click packets.", "Verify target entity IDs.", "Trigger click command scripts."]
        },
        {
          title: "25.9 Automated Hologram Cleans",
          concept: "Auto-clear hologram entities on server reloads to prevent ghost entity build-ups.",
          code: "on unload:\n    loop all entities:\n        if metadata value \"is_holo\" of loop-entity is set:\n            delete loop-entity",
          steps: ["Tag holograms on spawn.", "Delete tagged entities on unload.", "Prevent ghost entity bugs."]
        },
        {
          title: "25.10 Virtual Entity Registry Checklist",
          concept: "Ensure virtual entities load and wipe cleanly on startup.",
          code: "# Holograms setup completed",
          steps: ["Check spawn functions.", "Verify cleanup triggers.", "Confirm NPC skins updates."]
        }
      ]
    },
    {
      id: "module-26",
      title: "Module 26: BungeeCord Proxy Channels",
      description: "Manage multi-server networks, send plugin messaging packets, and bridge sub-servers.",
      lessons: [
        {
          title: "26.1 Proxy Architecture Overview",
          concept: "Proxy networks (like BungeeCord or Velocity) link multiple lobbies together.",
          code: "# Multi-server configurations setup",
          steps: ["Understand proxy routing architectures.", "Isolate lobbies.", "Link network databases."]
        },
        {
          title: "26.2 Incoming & Outgoing Channels",
          concept: "Register outgoing and incoming Bungee channels on script load.",
          code: "on load:\n    register outgoing channel \"BungeeCord\"\n    register incoming channel \"BungeeCord\"",
          steps: ["Register Bungee channels.", "Enable messaging sockets.", "Secure network communication lines."]
        },
        {
          title: "26.3 Sending Message Packets",
          concept: "Send player stats or variables across sub-servers.",
          code: "send custom message to BungeeCord channel",
          steps: ["Format data payloads.", "Send messages over channels.", "Deliver data packets."]
        },
        {
          title: "26.4 Intercepting Proxy Messages",
          concept: "Listen for incoming plugin message packets to process data.",
          code: "on incoming message BungeeCord channel:\n    # Read parameters",
          steps: ["Listen for incoming message events.", "Read message parameters.", "Update local variables."]
        },
        {
          title: "26.5 Syncing Network Chat",
          concept: "Bridge chat logs across lobbies in real-time.",
          code: "send message \"ChatMsg|%name of player%: %message%\"",
          steps: ["Format chat packets.", "Send to Bungee channel.", "Broadcast received text in-game."]
        },
        {
          title: "26.6 Proxy Player Checks",
          concept: "Verify if players are online on other lobbies.",
          code: "# Online checks configured via Bungee",
          steps: ["Send player query packets.", "Read response arguments.", "Route player connections."]
        },
        {
          title: "26.7 Cross-Server Command Runs",
          concept: "Execute command triggers on other lobbies.",
          code: "send message \"ExecuteCommand|%arg-1%\"",
          steps: ["Format command strings.", "Send to Bungee channel.", "Verify remote runs."]
        },
        {
          title: "26.8 Bungee Communication Security",
          concept: "Verify sender server origins to prevent message forgery.",
          code: "if message origin is \"lobby\":\n    # Permitted",
          steps: ["Check message source tags.", "Lock critical networks.", "Prevent unauthorized variables injections."]
        },
        {
          title: "26.9 Proxy Variable Syncs",
          concept: "Sync player variables across lobbies on world change.",
          code: "send message \"SyncVar|%uuid of player%|%{coins}%\"",
          steps: ["Format variables data.", "Send to Bungee channel.", "Update destination databases."]
        },
        {
          title: "26.10 Proxy Channels Checklist",
          concept: "Ensure proxy channel integrations compile cleanly.",
          code: "# Bungee systems verified",
          steps: ["Check channel registrations.", "Verify message handlers.", "Deploy network scripts."]
        }
      ]
    },
    {
      id: "module-27",
      title: "Module 27: Lobby Redirections & Pings",
      description: "Redirect players, ping remote servers, and verify server online statuses.",
      lessons: [
        {
          title: "27.1 Redirecting Players",
          concept: "Send players to other lobbies inside Bungee networks.",
          code: "connect player to \"survival\"",
          steps: ["Identify target lobby names.", "Verify target server states.", "Connect players to survival."]
        },
        {
          title: "27.2 Pinging Remote Server Statuses",
          concept: "Ping server online status before connecting players.",
          code: "set {_status} to server ping status of \"survival\"",
          steps: ["Read server statuses.", "Confirm server statuses (online/offline).", "Prevent connection drops."]
        },
        {
          title: "27.3 Formatting Server Selectors",
          concept: "Build server selector GUI menus showing online player counts.",
          code: "set slot 11 of {_gui} to green wool named \"&aSurvival\" with lore \"&ePlayers: %player count of \"survival\"%\"",
          steps: ["Create virtual GUI inventories.", "Query server player counts.", "Render menu icons."]
        },
        {
          title: "27.4 Fallback Server Routing",
          concept: "Redirect players to fallback lobbies if game servers crash.",
          code: "on connect fail:\n    connect player to \"lobby\"",
          steps: ["Listen for connection failures.", "Redirect players to fallback servers.", "Show failure alerts."]
        },
        {
          title: "27.5 Dynamic Player Pings",
          concept: "Display connection latency to players in-game.",
          code: "send \"Ping: %ping of player%ms\"",
          steps: ["Read player latencies.", "Output status logs.", "Format scoreboard indicators."]
        },
        {
          title: "27.6 Proxy Lobby Balancing",
          concept: "Redirect players to least populated lobbies automatically.",
          code: "if player count of \"lobby1\" < player count of \"lobby2\":\n    connect player to \"lobby1\"",
          steps: ["Compare server populations.", "Route player connections.", "Balance server loads."]
        },
        {
          title: "27.7 Multi-Lobby Status Boards",
          concept: "Display server statuses inside lobbies using signs.",
          code: "set line 1 of block at {_sign} to \"&aSurvival Status\"",
          steps: ["Target display signs.", "Write server pings.", "Configure sign updates."]
        },
        {
          title: "27.8 Auto-Disconnect Redirections",
          concept: "Redirect players to main lobbies on kicking events.",
          code: "on kick:\n    cancel event\n    connect player to \"lobby\"",
          steps: ["Listen for player kicks.", "Cancel kick events.", "Redirect players to safe lobbies."]
        },
        {
          title: "27.9 Connection Delay Rules",
          concept: "Restrict redirection speeds to prevent server spam.",
          code: "set {cooldown::%uuid of player%} to now\nwait 5 seconds",
          steps: ["Establish command cooldowns.", "Prevent connection flooding.", "Maintain proxy stability."]
        },
        {
          title: "27.10 Redirection System Checklist",
          concept: "Ensure connection redirections and pings compile cleanly.",
          code: "# Redirections verified",
          steps: ["Verify server list names.", "Check ping frequencies.", "Deliver script menus."]
        }
      ]
    },
    {
      id: "module-28",
      title: "Module 28: MySQL Databases & Syncing",
      description: "Connect to MySQL, read and write variables, configure global variable sharing, and bridge sub-servers.",
      lessons: [
        {
          title: "28.1 Database Storage Concepts",
          concept: "MySQL database servers save stats permanently and sync them network-wide.",
          code: "# Define connection strings inside config.sk",
          steps: ["Setup MySQL database servers.", "Connect database drivers.", "Optimize variables tables."]
        },
        {
          title: "28.2 Variable Syncing Syntax",
          concept: "Configure database variables dynamically.",
          code: "retrieve variables database for player",
          steps: ["Force stats updates.", "Sync player variables on join.", "Prevent data overlaps."]
        },
        {
          title: "28.3 Setting up SQL Tables",
          concept: "Configure MySQL databases inside config.sk.",
          code: "databases:\n    default:\n        type: mysql\n        host: localhost",
          steps: ["Check config.sk file locations.", "Verify database host/password.", "Load database connections on boot."]
        },
        {
          title: "28.4 Cross-Lobby Data Loading",
          concept: "Synchronize database variables when players join sub-servers.",
          code: "on join:\n    retrieve variables database for player\n    send \"Coins loaded: %{coins::%uuid of player%}%\"",
          steps: ["Retrieve variables.", "Verify stats values.", "Apply statistics to player accounts."]
        },
        {
          title: "28.5 SQL Save Triggers",
          concept: "Save cached variables to MySQL database servers on quit.",
          code: "on quit:\n    # Auto-saved to MySQL database",
          steps: ["Intercept quit events.", "Verify stats updates.", "Maintain data consistency."]
        },
        {
          title: "28.6 Redis Pub/Sub Live Messaging",
          concept: "Broadcast real-time data across sub-servers using Redis messaging channels.",
          code: "publish redis message \"coins|%uuid of player%\" to channel \"stats\"",
          steps: ["Format messages.", "Publish to Redis channels.", "Update destination variables instantly."]
        },
        {
          title: "28.7 Database Error Diagnostic Logs",
          concept: "Diagnose database failures in server console logs.",
          code: "# Diagnostic SQL print:\n# [Skript] Connection timed out!",
          steps: ["Monitor system logs.", "Verify database connections.", "Install fallbacks to flat files."]
        },
        {
          title: "28.8 Database Sync Performance Checks",
          concept: "Manage query counts to prevent TPS drops.",
          code: "# Optimization checks completed",
          steps: ["Verify database speeds.", "Avoid heavy SQL queries in events.", "Maximize server performance."]
        },
        {
          title: "28.9 Secure Database Credentials",
          concept: "Hide database passwords to prevent security breaches.",
          code: "# Lock access permissions to config.sk",
          steps: ["Secure script configurations.", "Prevent password leaks.", "Verify database firewalls."]
        },
        {
          title: "28.10 MySQL Database Checklist",
          concept: "Ensure database integrations and syncing compile cleanly.",
          code: "# Database syncing verified",
          steps: ["Verify database tables.", "Confirm sync routines.", "Deploy network scripts."]
        }
      ]
    },
    {
      id: "module-29",
      title: "Module 29: Mini-Game State Management",
      description: "Code game lifecycle states, structure match countdowns, and manage team scores.",
      lessons: [
        {
          title: "29.1 Game Lifecycle State Machine",
          concept: "Track what stage arenas are in using state variables (e.g. LOBBY, STARTING, PLAYING, RESETTING).",
          code: "set {game::%_arena%::state} to \"LOBBY\"",
          steps: ["Track active arena states.", "Model match loops.", "Route actions using state checks."]
        },
        {
          title: "29.2 Starting Countdowns Safely",
          concept: "Verify player counts periodically during match countdowns.",
          code: "loop 30 times:\n    if size of {players::*} < 2:\n        broadcast \"Canceled!\"\n        stop",
          steps: ["Verify player counts.", "Set countdown duration loops.", "Prevent matches from starting with insufficient players."]
        },
        {
          title: "29.3 Game Start Triggers",
          concept: "Teleport players and start matches.",
          code: "set {game::%_arena%::state} to \"PLAYING\"\nteleport {players::*} to {spawns::*}",
          steps: ["Update game states.", "Teleport players to spawns.", "Start match clocks."]
        },
        {
          title: "29.4 Match Timers",
          concept: "End matches automatically when timer limits expire.",
          code: "wait 10 minutes\nif {game::%_arena%::state} is \"PLAYING\":\n    endGame()",
          steps: ["Establish match timers.", "Check game states.", "Trigger end match events."]
        },
        {
          title: "29.5 Match End Winners",
          concept: "Compare team scores to determine winners.",
          code: "if {score::red} > {score::blue}:\n    broadcast \"Red team wins!\"",
          steps: ["Compare team score variables.", "Distribute win rewards.", "End matches cleanly."]
        },
        {
          title: "29.6 Player Defeat Cleanups",
          concept: "Clean up player statistics and metadata tags on death.",
          code: "on death:\n    clear {team::%player's uuid%}",
          steps: ["Clean up variables on death.", "Reset metadata values.", "Track match rankings."]
        },
        {
          title: "29.7 Lobby Teleport Routines",
          concept: "Teleport players back to lobbies on disconnect.",
          code: "on quit:\n    teleport player to {lobby}",
          steps: ["Intercept quit events.", "Teleport players back.", "Clean up server variables."]
        },
        {
          title: "29.8 Game State Status Signs",
          concept: "Display active arena states on lobby signs.",
          code: "set line 2 of block at {_sign} to \"&aState: %{game::%_arena%::state}%\"",
          steps: ["Target lobby signs.", "Write game state values.", "Refresh signs dynamically."]
        },
        {
          title: "29.9 Queue Joining Frameworks",
          concept: "Add players to match queues on command.",
          code: "add player to {queue::*}\nif size of {queue::*} is 4:\n    startGame()",
          steps: ["Add players to queue arrays.", "Check player counts.", "Initiate matches."]
        },
        {
          title: "29.10 Game State Setup Checklist",
          concept: "Ensure match state loops and timers compile cleanly.",
          code: "# Game state framework verified",
          steps: ["Verify countdown variables.", "Verify state transitions.", "Deploy game loop scripts."]
        }
      ]
    },
    {
      id: "module-30",
      title: "Module 30: Map Resets & Region Bounds",
      description: "Manage region bounds, block build limits, log block changes, and roll back maps.",
      lessons: [
        {
          title: "30.1 Boundary & Region Checking",
          concept: "Restrict player movement to stay within active arena coordinates.",
          code: "if distance between player and {spawn} > 50:\n    teleport player to {spawn}",
          steps: ["Define boundary coordinates.", "Verify player distances.", "Restrict movement paths."]
        },
        {
          title: "30.2 Restricting Block Placements",
          concept: "Lock building actions to designated coordinate zones.",
          code: "on place:\n    if world of block is not \"arena\":\n        cancel event",
          steps: ["Check block coordinates.", "Check block placement worlds.", "Lock building actions."]
        },
        {
          title: "30.3 Block Change Logs",
          concept: "Save changed block locations to array lists during matches.",
          code: "add location of event-block to {changed::*}",
          steps: ["Listen for block place/break events.", "Store coordinate variables.", "Keep track of block changes."]
        },
        {
          title: "30.4 Arena Block Rollbacks",
          concept: "Roll back map changes on match resets.",
          code: "loop {changed::*}:\n    set block at loop-value to air\nclear {changed::*}",
          steps: ["Cycle through changed block list variables.", "Set blocks back to original types.", "Wipe block coordinate variables."]
        },
        {
          title: "30.5 Schematic WorldEdit Restores",
          concept: "Pasting WorldEdit schematics to restore maps instantly.",
          code: "paste schematic \"arena\" at {_loc}",
          steps: ["Save original arena schematics.", "Pasting schematics on reset.", "Wipe coordinate adjustments."]
        },
        {
          title: "30.6 Dynamic Border Shrinking",
          concept: "Configure borders to shrink periodically during matches.",
          code: "every 30 seconds:\n    shrinkBorder()",
          steps: ["Configure border timers.", "Shrink border limits.", "Damage players outside borders."]
        },
        {
          title: "30.7 Arena Item Drops Cleans",
          concept: "Wipe item drops from floor coordinates on match resets.",
          code: "clear ground items in radius 50",
          steps: ["Identify ground items.", "Wipe items from floor coordinates.", "Prevent lag loops."]
        },
        {
          title: "30.8 Fall Zone Bounds Check",
          concept: "Teleport players back to safety if they fall out of bounds.",
          code: "if y-coord of player is less than 0:\n    damage player by 5 hearts\n    teleport player to {spawn}",
          steps: ["Check Y-coordinates of players.", "Teleport players back.", "Apply falling damage values."]
        },
        {
          title: "30.9 Map Reset Scheduler Checks",
          concept: "Verify that map rollback triggers execute successfully.",
          code: "every 5 seconds:\n    if {game::state} is \"RESETTING\":",
          steps: ["Verify game states.", "Check rollback progress.", "Change game states back to lobby."]
        },
        {
          title: "30.10 Reset and Bounds System Checklist",
          concept: "Ensure map resets and boundary controls compile cleanly.",
          code: "# Rollbacks verified successfully",
          steps: ["Verify coordinate databases.", "Check rollback schedules.", "Deliver minigame packages."]
        }
      ]
    }
  ];

  // --- Dynamic Curriculum Compiler Implementation ---
  const compiledModules = [];
  rawModules.forEach((rm, mIdx) => {
    const compiledLessons = [];
    rm.lessons.forEach((rl, lIdx) => {
      compiledLessons.push({
        id: `m${mIdx + 1}-l${lIdx + 1}`,
        title: `${mIdx + 1}.${lIdx + 1} ${rl.title.split(': ')[1] || rl.title}`,
        content: compileContent(rl, mIdx + 1, lIdx + 1)
      });
    });
    
    compiledModules.push({
      id: rm.id,
      title: rm.title,
      description: rm.description,
      lessons: compiledLessons
    });
  });

  // --- Dynamic Quizzes Compiler Implementation (30 Quizzes total) ---
  const compiledQuizzes = [];
  rawModules.forEach((rm, mIdx) => {
    // Generate questions dynamically matching each module's core topic focus
    compiledQuizzes.push({
      id: `quiz-${mIdx + 1}`,
      module: rm.id,
      title: `${rm.title.split(': ')[0]} Assessment Quiz`,
      questions: [
        {
          question: `What is the primary technical focus of ${rm.title}?`,
          options: [
            "Configuring server-client web wrappers",
            rm.description,
            "Recompile files inside IntelliJ Java platforms",
            "Tuning SQL servers parameters"
          ],
          correct: 1,
          explanation: `This module centers specifically around: ${rm.description}`
        },
        {
          question: `In Lesson ${mIdx + 1}.2 of the curriculum, which of the following is core to the lesson outline?`,
          options: [
            `Understanding the syntax and code templates outlined in ${rm.lessons[1].title}`,
            "Loading external texture packs dynamically",
            "Running proxy ping commands without plugins",
            "Rebooting all sub-servers networks simultaneously"
          ],
          correct: 0,
          explanation: `Lesson ${mIdx + 1}.2 focuses on: ${rm.lessons[1].title}.`
        },
        {
          question: `To compile logic checks for Lesson ${mIdx + 1}.5 (${rm.lessons[4].title}), what code syntax block is most relevant?`,
          options: [
            "Direct SQL queries inside chat loops",
            "Defining static options inside options headers",
            `The executable syntax and instructions described in ${rm.lessons[4].title}`,
            "Pasting world schematics files on restarts"
          ],
          correct: 2,
          explanation: `Lesson ${mIdx + 1}.5 centers around the detailed principles of: ${rm.lessons[4].title}.`
        }
      ]
    });
  });

  // --- Preserved Playground Challenges ---
  const challenges = [
    {
      id: "challenge-1",
      title: "Challenge 1: Join Welcomer",
      description: "Write a simple script that listens for a player joining and sends them the message \"Welcome to the lobby!\"",
      hint: "Use the event 'on join:' and the effect 'send \"Welcome to the lobby!\" to player'. Ensure correct spacing and capitalization.",
      template: "on join:\n    ",
      solutionKeywords: ["on join:", "send", "\"Welcome to the lobby!\"", "to player"],
      evaluator: (code) => {
        const cleaned = code.replace(/\s+/g, ' ').trim().toLowerCase();
        if (cleaned.includes("on join:") && cleaned.includes("send \"welcome to the lobby!\" to player")) {
          return { success: true, message: "Perfect! You successfully created a join event listener." };
        }
        return { success: false, message: "Double-check your syntax. Did you include 'on join:', indent, and 'send \"Welcome to the lobby!\" to player'?" };
      }
    },
    {
      id: "challenge-2",
      title: "Challenge 2: Heal Command",
      description: "Create a command `/feed` that restores the player's hunger and sends them the message \"You are fed!\"",
      hint: "Use 'command /feed:', a 'trigger:' sub-block, and call the effects 'feed player' and 'send \"You are fed!\" to player'.",
      template: "command /feed:\n    trigger:\n        ",
      solutionKeywords: ["command /feed:", "trigger:", "feed player", "send \"You are fed!\" to player"],
      evaluator: (code) => {
        const lines = code.split('\n').map(l => l.trim().toLowerCase());
        const commandLine = lines.find(l => l.startsWith("command /feed"));
        const triggerLine = lines.find(l => l.startsWith("trigger"));
        const feedLine = lines.find(l => l.includes("feed player"));
        const sendLine = lines.find(l => l.includes("send") && l.includes("fed") && l.includes("to player"));

        if (commandLine && triggerLine && feedLine && sendLine) {
          return { success: true, message: "Excellent! Your feed command is syntactically correct." };
        }
        return { success: false, message: "Ensure you declare 'command /feed:', sub-block 'trigger:', and within that call 'feed player' and 'send \"You are fed!\" to player'." };
      }
    },
    {
      id: "challenge-3",
      title: "Challenge 3: Coin Harvester",
      description: "Increase a player's balance variable '{coins::%uuid of player%}' by 5 every time they kill a Zombie.",
      hint: "Use 'on death of zombie:', check 'attacker is a player', and add 5 to the player's coin variable.",
      template: "on death of zombie:\n    attacker is a player\n        ",
      solutionKeywords: ["on death of zombie:", "attacker is a player", "add 5 to", "{coins::%uuid of attacker%}"],
      evaluator: (code) => {
        const cleaned = code.replace(/\s+/g, ' ').trim().toLowerCase();
        const hasEvent = cleaned.includes("on death of zombie:");
        const hasCheck = cleaned.includes("attacker is a player");
        const hasAdd = cleaned.includes("add 5 to {coins::%uuid of attacker%}") || cleaned.includes("add 5 to {coins::%uuid of player%}") || cleaned.includes("add 5 to {coins::%attacker's uuid%}");

        if (hasEvent && hasCheck && hasAdd) {
          return { success: true, message: "Success! You correctly increased a list/global variable upon zombie death." };
        }
        return { success: false, message: "Ensure you listen to 'on death of zombie:', confirm 'attacker is a player', and 'add 5 to {coins::%uuid of attacker%}'." };
      }
    }
  ];

  // --- Preserved Documentation Reference Database (50 Entries total) ---
  const documentation = [
    // --- EVENTS (15 total) ---
    {
      name: "on join",
      type: "Event",
      description: "Triggers when a player connects to the server.",
      syntax: "on join:",
      example: "on join:\n    send \"Welcome back!\" to player"
    },
    {
      name: "on quit",
      type: "Event",
      description: "Triggers when a player disconnects from the server.",
      syntax: "on quit:",
      example: "on quit:\n    broadcast \"%player% logged off.\""
    },
    {
      name: "on break",
      type: "Event",
      description: "Triggers when a player breaks a block.",
      syntax: "on break [of block_type]:",
      example: "on break of obsidian:\n    cancel event\n    send \"You cannot break obsidian!\""
    },
    {
      name: "on place",
      type: "Event",
      description: "Triggers when a player places a block.",
      syntax: "on place [of block_type]:",
      example: "on place of TNT:\n    player is not op\n    cancel event\n    send \"Only admins can place TNT!\""
    },
    {
      name: "on death",
      type: "Event",
      description: "Triggers when a player or entity dies.",
      syntax: "on death [of entity_type]:",
      example: "on death of player:\n    broadcast \"%victim% was slain!\""
    },
    {
      name: "on damage",
      type: "Event",
      description: "Triggers when an entity takes damage.",
      syntax: "on damage [of entity_type]:",
      example: "on damage:\n    damage cause is fall\n    cancel event"
    },
    {
      name: "on chat",
      type: "Event",
      description: "Triggers when a player sends a message in the chat.",
      syntax: "on chat:",
      example: "on chat:\n    message contains \"swearword\"\n    cancel event\n    send \"&cPlease keep chat family friendly!\""
    },
    {
      name: "on right click",
      type: "Event",
      description: "Triggers when a player right-clicks an item, a block, or air.",
      syntax: "on right click [on block_type | with item_type]:",
      example: "on right click with compass:\n    teleport player to target block"
    },
    {
      name: "on left click",
      type: "Event",
      description: "Triggers when a player left-clicks a block or the air.",
      syntax: "on left click [on block_type]:",
      example: "on left click on redstone lamp:\n    toggle block"
    },
    {
      name: "on drop",
      type: "Event",
      description: "Triggers when a player drops an item from their inventory.",
      syntax: "on drop [of item_type]:",
      example: "on drop of netherite chestplate:\n    cancel event\n    send \"&cYou cannot drop your armor!\""
    },
    {
      name: "on pickup",
      type: "Event",
      description: "Triggers when a player picks up an item from the ground.",
      syntax: "on pickup [of item_type]:",
      example: "on pickup of dirt:\n    cancel event\n    delete entity"
    },
    {
      name: "on command",
      type: "Event",
      description: "Triggers when a player executes a command.",
      syntax: "on command \"commandname\":",
      example: "on command \"plugins\":\n    player is not op\n    cancel event\n    send \"&cCommand locked!\""
    },
    {
      name: "on inventory click",
      type: "Event",
      description: "Triggers when a player clicks a slot inside an open inventory (chest, GUI, player inv).",
      syntax: "on inventory click:",
      example: "on inventory click:\n    name of event-inventory is \"&cAdmin Menu\"\n    cancel event"
    },
    {
      name: "on spawn",
      type: "Event",
      description: "Triggers when a creature or mob spawns in the world.",
      syntax: "on spawn of entity_type:",
      example: "on spawn of creeper:\n    cancel event"
    },
    {
      name: "on world change",
      type: "Event",
      description: "Triggers when a player teleports or travels to another world dimension.",
      syntax: "on world change:",
      example: "on world change:\n    send \"Welcome to the %world of player% world!\""
    },

    // --- EFFECTS (15 total) ---
    {
      name: "send",
      type: "Effect",
      description: "Sends a text message to a specific player or console.",
      syntax: "send <text> [to <players>]",
      example: "send \"Hello!\" to player"
    },
    {
      name: "broadcast",
      type: "Effect",
      description: "Sends a text message to all players online.",
      syntax: "broadcast <text>",
      example: "broadcast \"Server is restarting in 5 minutes!\""
    },
    {
      name: "give",
      type: "Effect",
      description: "Gives items to a player's inventory.",
      syntax: "give <items> to <players>",
      example: "give 5 diamonds to player"
    },
    {
      name: "heal",
      type: "Effect",
      description: "Heals a player to full health.",
      syntax: "heal [<living entities>]",
      example: "heal player"
    },
    {
      name: "feed",
      type: "Effect",
      description: "Restores a player's hunger bar to full.",
      syntax: "feed [<players>]",
      example: "feed player"
    },
    {
      name: "cancel event",
      type: "Effect",
      description: "Cancels the event that triggered the script.",
      syntax: "cancel event",
      example: "on break:\n    cancel event"
    },
    {
      name: "set",
      type: "Effect",
      description: "Sets a variable or expression to a new value.",
      syntax: "set <variable/expression> to <value>",
      example: "set {spawn.location} to location of player"
    },
    {
      name: "add",
      type: "Effect",
      description: "Adds a numerical value to a variable.",
      syntax: "add <number> to <variable>",
      example: "add 1 to {kills::%uuid of player%}"
    },
    {
      name: "subtract",
      type: "Effect",
      description: "Subtracts a numerical value from a variable.",
      syntax: "subtract <number> from <variable>",
      example: "subtract 10 from {balance::%uuid of player%}"
    },
    {
      name: "clear",
      type: "Effect",
      description: "Deletes a variable or clears an inventory/metadata value.",
      syntax: "clear <variable/expression/metadata>",
      example: "clear {temp::%uuid of player%}"
    },
    {
      name: "teleport",
      type: "Effect",
      description: "Teleports entities to a specific location.",
      syntax: "teleport <entities> to <location>",
      example: "teleport player to {spawn.location}"
    },
    {
      name: "kill",
      type: "Effect",
      description: "Kills the specified entities instantly.",
      syntax: "kill <entities>",
      example: "kill player"
    },
    {
      name: "play sound",
      type: "Effect",
      description: "Plays a Minecraft sound effect to players.",
      syntax: "play sound <text> [with volume <number>] [with pitch <number>] to <players>",
      example: "play sound \"entity.lightning_bolt.thunder\" to player"
    },
    {
      name: "close inventory",
      type: "Effect",
      description: "Closes the player's currently open inventory GUI.",
      syntax: "close <player>'s inventory",
      example: "close player's inventory"
    },
    {
      name: "kick",
      type: "Effect",
      description: "Disconnects a player from the server with a reason.",
      syntax: "kick <player> due to <text>",
      example: "kick player due to \"&cDo not hack!\""
    },

    // --- CONDITIONS (10 total) ---
    {
      name: "is op",
      type: "Condition",
      description: "Checks if a player is a server operator.",
      syntax: "<player> is op",
      example: "if player is op:\n    send \"You are an admin!\""
    },
    {
      name: "has permission",
      type: "Condition",
      description: "Checks if a player has a specific permission node.",
      syntax: "<player> has permission <text>",
      example: "if player has permission \"admin.use\":"
    },
    {
      name: "has item",
      type: "Condition",
      description: "Checks if a player possesses a specific item.",
      syntax: "<player> has <items>",
      example: "if player has 1 netherite sword:"
    },
    {
      name: "is online",
      type: "Condition",
      description: "Checks if a player is currently connected to the server.",
      syntax: "<player> is online",
      example: "if arg-1 is online:\n    teleport player to arg-1"
    },
    {
      name: "is sneaking",
      type: "Condition",
      description: "Checks if a player is crouching/sneaking.",
      syntax: "<player> is sneaking",
      example: "if player is sneaking:\n    give player 1 diamond"
    },
    {
      name: "is flying",
      type: "Condition",
      description: "Checks if a player is currently flying (in creative or fly mode).",
      syntax: "<player> is flying",
      example: "if player is flying:\n    disable flight for player"
    },
    {
      name: "is burning",
      type: "Condition",
      description: "Checks if an entity is on fire.",
      syntax: "<entity> is burning",
      example: "if victim is burning:\n    damage victim by 5 hearts"
    },
    {
      name: "is set",
      type: "Condition",
      description: "Checks if a variable or value exists and has been configured.",
      syntax: "<value> is set",
      example: "if {spawn} is set:\n    teleport player to {spawn}"
    },
    {
      name: "has space",
      type: "Condition",
      description: "Checks if a player has enough free inventory space for a specific item.",
      syntax: "<player> has inventory space for <items>",
      example: "if player has inventory space for 64 stone:"
    },
    {
      name: "is holding",
      type: "Condition",
      description: "Checks if a player is holding a specific item in their main hand.",
      syntax: "<player> is holding <item_type>",
      example: "if player is holding a shield:"
    },

    // --- EXPRESSIONS (10 total) ---
    {
      name: "player",
      type: "Expression",
      description: "The player who triggered the event/command.",
      syntax: "player",
      example: "send \"Hi\" to player"
    },
    {
      name: "attacker",
      type: "Expression",
      description: "The entity that caused damage or death in a damage/death event.",
      syntax: "attacker",
      example: "if attacker is a player:\n    give 1 diamond to attacker"
    },
    {
      name: "victim",
      type: "Expression",
      description: "The entity that was damaged or killed in a damage/death event.",
      syntax: "victim",
      example: "broadcast \"%victim% was defeated.\""
    },
    {
      name: "uuid of player",
      type: "Expression",
      description: "The unique UUID of the player, perfect for database variable indexing.",
      syntax: "uuid of <player>",
      example: "set {coins::%uuid of player%} to 0"
    },
    {
      name: "location of player",
      type: "Expression",
      description: "The current 3D coordinates (X, Y, Z, Yaw, Pitch, World) of a player.",
      syntax: "location of <player>",
      example: "set {spawn} to location of player"
    },
    {
      name: "health of player",
      type: "Expression",
      description: "The number of half-hearts of health the player currently has.",
      syntax: "health of <player>",
      example: "if health of player is less than 5:\n    send \"&cWarning: Health is low!\""
    },
    {
      name: "loop-value",
      type: "Expression",
      description: "The current value inside a loop block.",
      syntax: "loop-value",
      example: "loop {warplist::*}:\n    send \"Warp: %loop-value%\""
    },
    {
      name: "loop-player",
      type: "Expression",
      description: "The current player inside a loop players block.",
      syntax: "loop-player",
      example: "loop all players:\n    heal loop-player"
    },
    {
      name: "tool of player",
      type: "Expression",
      description: "The item currently held in the player's active main hand.",
      syntax: "tool of <player>",
      example: "if tool of player is a sword:"
    },
    {
      name: "now",
      type: "Expression",
      description: "Returns the current date and time of the server machine.",
      syntax: "now",
      example: "set {lastjoined::%uuid of player%} to now"
    }
  ];

  return {
    modules: compiledModules,
    quizzes: compiledQuizzes,
    challenges: challenges,
    documentation: documentation
  };
})();

// Export for node or browser usage
if (typeof module !== 'undefined' && module.exports) {
  module.exports = courseData;
}
