#![no_std]
use core::panic::PanicInfo;
#[panic_handler]
fn panic(_: &PanicInfo) -> ! { loop {} }

// Fixed 1/120 s steps. Platforms only stop downward motion.
struct Body {
    x: f64, y: f64, vy: f64,
    floor: i32, grace_ticks: i32, jump_buffer: i32,
    platforms: [[f64; 3]; 12], count: usize,
}
static mut PLAYER: Body = Body {
    x: 0., y: 0., vy: 0., floor: 0, grace_ticks: 0, jump_buffer: 0,
    platforms: [[0.; 3]; 12], count: 0,
};

// Keep the names used by the game and its JavaScript fallback.
#[unsafe(export_name = "reiniciar")]
pub extern "C" fn reset(x: f64, y: f64) {
    unsafe {
        PLAYER.x=x; PLAYER.y=y; PLAYER.vy=0.; PLAYER.floor=0;
        PLAYER.grace_ticks=10; PLAYER.jump_buffer=0; PLAYER.count=0;
    }
}
#[unsafe(export_name = "plataforma")]
pub extern "C" fn add_platform(left: f64, right: f64, y: f64) {
    unsafe {
        if PLAYER.count<12 && left<right {
            PLAYER.platforms[PLAYER.count]=[left,right,y];
            PLAYER.count+=1;
        }
    }
}
#[unsafe(export_name = "paso")]
pub extern "C" fn step(direction: i32, jump: i32) {
    let player=unsafe { &mut *core::ptr::addr_of_mut!(PLAYER) };
    if jump!=0 { player.jump_buffer=14; }
    if player.jump_buffer>0 && player.grace_ticks>0 {
        player.vy=-735.; player.jump_buffer=0; player.grace_ticks=0;
    }
    player.x=(player.x+direction.clamp(-1,1) as f64 * 2.8).clamp(40.,1326.);
    player.vy=(player.vy+15.).min(900.);
    let mut y=player.y+player.vy/120.;
    player.floor=-1;
    if player.vy>=0. {
        for i in 0..player.count {
            let [left,right,height]=player.platforms[i];
            if player.y<=height && height<=y && player.x>=left-10. && player.x<=right+10. {
                y=height; player.vy=0.; player.floor=i as i32;
            }
        }
    }
    player.y=y;
    player.grace_ticks=if player.floor>=0 {10} else {(player.grace_ticks-1).max(0)};
    player.jump_buffer=(player.jump_buffer-1).max(0);
}
#[unsafe(export_name = "pos_x")]
pub extern "C" fn position_x() -> f64 { unsafe { PLAYER.x } }
#[unsafe(export_name = "pos_y")]
pub extern "C" fn position_y() -> f64 { unsafe { PLAYER.y } }
#[unsafe(export_name = "suelo")]
pub extern "C" fn floor_index() -> i32 { unsafe { PLAYER.floor } }
