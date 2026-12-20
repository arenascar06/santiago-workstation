#![no_std]
use core::panic::PanicInfo;
#[panic_handler]
fn panic(_: &PanicInfo) -> ! { loop {} }

// Paso fijo de 1/120 s. Las plataformas solo detienen la caída.
struct Cuerpo {
    x: f64, y: f64, vy: f64, piso: i32, margen: i32, salto: i32,
    plataformas: [[f64; 3]; 12], n: usize,
}
static mut J: Cuerpo = Cuerpo {
    x: 0., y: 0., vy: 0., piso: 0, margen: 0, salto: 0,
    plataformas: [[0.; 3]; 12], n: 0,
};

#[no_mangle]
pub extern "C" fn reiniciar(x:f64,y:f64) {
    unsafe { J.x=x; J.y=y; J.vy=0.; J.piso=0; J.margen=10; J.salto=0; J.n=0; }
}
#[no_mangle]
pub extern "C" fn plataforma(izq:f64,der:f64,y:f64) {
    unsafe { if J.n<12 && izq<der { J.plataformas[J.n]=[izq,der,y]; J.n+=1; } }
}
#[no_mangle]
pub extern "C" fn paso(direccion:i32,saltar:i32) {
    let j=unsafe { &mut *core::ptr::addr_of_mut!(J) };
    if saltar!=0 { j.salto=14; }
    if j.salto>0 && j.margen>0 {
        j.vy=-735.; j.salto=0; j.margen=0;
    }
    j.x=(j.x+direccion.clamp(-1,1) as f64 * 2.8).clamp(40.,1326.);
    j.vy=(j.vy+15.).min(900.);
    let mut y=j.y+j.vy/120.;
    j.piso=-1;
    if j.vy>=0. {
        for i in 0..j.n {
            let [izq,der,h]=j.plataformas[i];
            if j.y<=h && h<=y && j.x>=izq-10. && j.x<=der+10. {
                y=h; j.vy=0.; j.piso=i as i32;
            }
        }
    }
    j.y=y;
    j.margen=if j.piso>=0 {10} else {(j.margen-1).max(0)};
    j.salto=(j.salto-1).max(0);
}
#[no_mangle]
pub extern "C" fn pos_x()->f64{unsafe{J.x}}
#[no_mangle]
pub extern "C" fn pos_y()->f64{unsafe{J.y}}
#[no_mangle]
pub extern "C" fn suelo()->i32{unsafe{J.piso}}
